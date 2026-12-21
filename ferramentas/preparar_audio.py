"""Prepara o ambiente do Bosque, seus animais e a amostra do beija-flor.

Uso opcional: python ferramentas/preparar_audio.py PASTA_DAS_GRAVACOES
Requer NumPy, SciPy, FFmpeg e originais nomeados pelo número do Freesound.
Os MP3 prontos acompanham o projeto. Para experimentar, trabalhe em uma cópia.
"""

import argparse
from functools import lru_cache
from pathlib import Path
import subprocess as sp
import numpy as np
from scipy import signal as sig
from scipy.ndimage import gaussian_filter

SR = 32000
DEST = Path(__file__).resolve().parents[1] / "assets" / "sounds"
args = argparse.ArgumentParser()
args.add_argument("originais", type=Path)
SRC = args.parse_args().originais


@lru_cache(None)
def ler(nome):
    return (
        np.frombuffer(
            sp.check_output(
                [
                    "ffmpeg",
                    "-v",
                    "fatal",
                    "-i",
                    str(SRC / (str(nome) + ".mp3")),
                    "-ar",
                    str(SR),
                    "-ac",
                    "2",
                    "-f",
                    "f32le",
                    "-",
                ]
            ),
            "<f",
        )
        .reshape(-1, 2)
        .astype(float)
    )


def db(x):
    return 20 * np.log10(max(float(x), 1e-10))


def trecho(nome, inicio, duracao, banda):
    y = ler(nome)[round(inicio * SR) : round((inicio + duracao) * SR)].copy()
    sos = sig.butter(4, banda, fs=SR, btype="bandpass", output="sos")
    return sig.sosfiltfilt(sos, y, axis=0)


def retirar_fundo(y, intensidade=0.6):
    """Atenuação espectral suave do fundo estacionário; não cria sons novos."""
    canais = []
    for c in y.T:
        f, t, z = sig.stft(c, SR, nperseg=512, noverlap=384)
        p = np.abs(z) ** 2
        fundo = np.percentile(p, 22, axis=1)[:, None]
        # Piso de ganho e suavização evitam artefatos metálicos do gate.
        g = np.sqrt(np.clip(1 - intensidade * fundo / (p + 1e-12), 0.16, 1))
        g = gaussian_filter(g, sigma=(0.8, 1.2))
        _, out = sig.istft(z * g, SR, nperseg=512, noverlap=384)
        canais.append(out[: len(y)])
    return np.column_stack(canais)


def fade(y, seg=0.1):
    n = min(round(seg * SR), len(y) // 3)
    env = np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    y = y.copy()
    y[:n] *= env[:, None]
    y[-n:] *= env[::-1, None]
    return y


def normalizar(y, ativo, pico, percentil=90):
    bloco = round(SR * 0.025)
    b = y[: len(y) // bloco * bloco].reshape(-1, bloco * 2)
    ref = np.sqrt(np.percentile(np.mean(b * b, axis=1), percentil))
    return y * min(
        10 ** (ativo / 20) / max(ref, 1e-10), 10 ** (pico / 20) / max(abs(y).max(), 1e-10)
    )


def nivelar_rms(y, alvo, pico):
    """Limita picos raros sem deixar todo o restante da gravação inaudível."""
    y = y.copy()
    teto = 10 ** (pico / 20)
    rms = 10 ** (alvo / 20)
    for _ in range(3):
        ganho = min(rms / max(y.std(), 1e-10), 12)
        y = teto * np.tanh(y * ganho / teto)
    return y


def gate_transientes(y):
    n = round(SR * 0.018)
    e = np.sqrt(np.convolve(np.mean(y * y, axis=1), np.ones(n) / n, mode="same"))
    e0, e1 = np.percentile(e, [42, 88])
    g = np.clip((e - e0) / max(e1 - e0, 1e-9), 0, 1)
    g = 0.08 + 0.92 * g * g * (3 - 2 * g)
    return y * g[:, None]


def recorte(nome, inicio, duracao, banda, ativo, pico, transicao=0.08, limpar=0.6):
    return normalizar(
        fade(retirar_fundo(trecho(nome, inicio, duracao, banda), limpar), transicao), ativo, pico
    )


def salvar(nome, y):
    assert abs(y).max() < 0.95
    path = DEST / (nome + ".mp3")
    sp.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "f32le",
            "-ar",
            str(SR),
            "-ac",
            "2",
            "-i",
            "-",
            "-b:a",
            "128k",
            str(path),
        ],
        input=y.astype("<f4").tobytes(),
        check=True,
    )
    print(
        nome,
        "duração",
        round(len(y) / SR, 3),
        "RMS",
        round(db(y.std()), 1),
        "pico",
        round(db(abs(y).max()), 1),
        flush=True,
    )


def loop_suave(y, segundos=60, crossfade=4):
    """Crossfade com soma correta em ambos os lados, sem índices duplicados."""
    n = segundos * SR
    c = crossfade * SR
    if len(y) < n + c:
        raise ValueError("Gravação curta para a duração solicitada.")
    y = y[: n + c]
    fase = np.linspace(0, np.pi / 2, c)
    # Começo e fim são trechos adjacentes de uma gravação natural.
    out = y[c : c + n].copy()
    out[-c:] = out[-c:] * np.cos(fase[:, None]) + y[:c] * np.sin(fase[:, None])
    # Rotacionar preserva a continuidade e posiciona a junção no meio da transição.
    out = np.roll(out, c // 2, axis=0)
    return out


def cachoeira():
    # Mesmos trechos, filtro e ganho do som aprovado. Troca apenas a junção:
    # a versão anterior usava índices repetidos com += e perdia uma das camadas.
    a = ler(855677)[8 * SR : 72 * SR]
    sos = sig.butter(3, (140, 4800), fs=SR, btype="bandpass", output="sos")
    y = sig.sosfilt(sos, a, axis=0)
    n = 4 * SR
    env = np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    antigo = y.copy()
    antigo[:n] *= env[:, None]
    antigo[-n:] *= env[::-1, None]
    ref = np.sqrt(np.percentile(np.mean(antigo.reshape(-1, 6400) ** 2, axis=1), 95))
    ganho = min(10 ** (-29 / 20) / max(ref, 1e-9), 0.22 / max(abs(antigo).max(), 1e-9))
    y *= ganho * np.sqrt([0.76, 1.24])
    return loop_suave(y)


def vento(source, inicio, banda, nivel, duracao=60):
    y = trecho(source, inicio, duracao + 4, banda)
    # Suaviza as rajadas sem apagar a modulação da brisa. Banda alta atenuada
    # para não trazer cantos de fundo nem o ruído áspero de microfone.
    out = loop_suave(y, duracao)
    return nivelar_rms(out, nivel, -27)


# A queda de água cobre o vento suave das copas.
mori = vento(858679, 14, (155, 690), -44) + cachoeira()
salvar("mori", mori)

# Beija-flor: gravação real de pequenos piados, sem chuva, asas inventadas ou outras aves.
b = recorte(399440, 19.1, 3.8, (2600, 8200), -23.5, -13, 0.12, 0.95)
b = nivelar_rms(b, -30.3, -13.0)
salvar("fauna-beija-flor", b)


# Extração dos contatos isolados do esquilo em uma sequência de mastigação
# registrada em Toronto. As mordidas serão disparadas no pico da animação.
a = trecho(570988, 23, 22, (650, 4700))
n = round(SR * 0.015)
env = np.sqrt(np.convolve(np.mean(a * a, axis=1), np.ones(n) / n, mode="same"))
picos, _ = sig.find_peaks(env, distance=round(SR * 0.34), prominence=np.percentile(env, 82) * 0.55)
# Isolar pequenos estalos, evitar trechos de raspagem longa.
candidatos = []
for p in picos:
    if p < 0.13 * SR or p > len(a) - 0.15 * SR:
        continue
    pre = np.mean(env[p - round(0.10 * SR) : p - round(0.03 * SR)])
    pos = np.mean(env[p + round(0.055 * SR) : p + round(0.13 * SR)])
    destaque = env[p] / max((pre + pos) * 0.5, 1e-8)
    window = a[p - round(0.035 * SR) : p + round(0.095 * SR)]
    crista = db(abs(window).max() / max(window.std(), 1e-10))
    if destaque > 2.2:
        candidatos.append((crista + 3 / destaque, p))
candidatos = sorted(candidatos)
escolhidos = []
for _, p in candidatos:
    if all(abs(p - q) > 0.55 * SR for q in escolhidos):
        escolhidos.append(p)
    if len(escolhidos) == 4:
        break
if len(escolhidos) < 4:
    raise ValueError("Poucas mordidas isoladas no arquivo original.")
for i, p in enumerate(sorted(escolhidos), 1):
    y = a[p - round(0.035 * SR) : p + round(0.095 * SR)]
    y = normalizar(fade(y, 0.017), -23, -13.3, 85)
    print("esquilo", i, "origem", round(23 + p / SR, 3), flush=True)
    salvar("fauna-esquilo-" + str(i), y)


# O ouriço tem pequenos sons reais de alimentação. Sem respiração repetitiva.
for i, at in enumerate([1.5, 6.0], 1):
    y = retirar_fundo(trecho(528180, at, 1.7, (800, 4500)), 0.98)
    y = nivelar_rms(fade(gate_transientes(y), 0.13), -31.3, -15.5)
    salvar("fauna-ourico-" + str(i), y)


# Passarinho de peito alaranjado: pisco-de-peito-ruivo isolado.
for i, at in enumerate([5.3, 14.1], 1):
    y = recorte(434024, at, 2.8, (1250, 6800), -25, -13.8, 0.15, 0.35)
    salvar("fauna-passarinho-" + str(i), y)
