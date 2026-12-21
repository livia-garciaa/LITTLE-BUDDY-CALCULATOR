"""Remix de Fadas e Gelo a partir das gravações creditadas em CREDITOS-AUDIO.md.
Uso: python ferramentas/preparar_fadas_gelo.py DIRETORIO_DAS_GRAVACOES
Mares, Bosque e portal não são gravados por este script.
"""

import argparse
from functools import lru_cache
from pathlib import Path
import subprocess as sp
import numpy as np
from scipy import signal
from scipy.ndimage import gaussian_filter

SR = 32000
DEST = Path(__file__).resolve().parents[1] / "assets" / "sounds"
parser = argparse.ArgumentParser()
parser.add_argument("originais", type=Path)
SRC = parser.parse_args().originais


@lru_cache(None)
def ler(nome):
    return (
        np.frombuffer(
            sp.check_output(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-i",
                    str(SRC / (nome + ".mp3")),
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


def trecho(nome, inicio, duracao, banda):
    y = ler(nome)[round(inicio * SR) : round((inicio + duracao) * SR)].copy()
    return signal.sosfiltfilt(
        signal.butter(3, banda, btype="bandpass", fs=SR, output="sos"), y, axis=0
    )


def rms(y):
    return np.sqrt(np.mean(y * y))


def nivel(y, db, pico):
    teto = 10 ** (pico / 20)
    for _ in range(3):
        y = teto * np.tanh(y * min(16, 10 ** (db / 20) / max(rms(y), 1e-10)) / teto)
    return y


def limpar(y, intensidade=0.85):
    canais = []
    for c in y.T:
        f, t, z = signal.stft(c, SR, nperseg=512, noverlap=384)
        p = np.abs(z) ** 2
        ruido = np.percentile(p, 25, axis=1)[:, None]
        g = np.sqrt(np.clip(1 - intensidade * ruido / (p + 1e-12), 0.05, 1))
        _, out = signal.istft(z * gaussian_filter(g, (0.8, 1.3)), SR, nperseg=512, noverlap=384)
        canais.append(out[: len(y)])
    return np.column_stack(canais)


def fade(y, seg=0.10):
    y = y.copy()
    n = min(round(seg * SR), len(y) // 3)
    e = np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    y[:n] *= e[:, None]
    y[-n:] *= e[::-1, None]
    return y


def sonoro(nome, inicio, dur, banda, db=-27, pico=-12, limpeza=0.85):
    return nivel(fade(limpar(trecho(nome, inicio, dur, banda), limpeza)), db, pico)


def loop(nome, inicio, dur, banda, db, pico, trans=4):
    y = trecho(nome, inicio, dur + trans, banda)
    n = round(dur * SR)
    c = round(trans * SR)
    assert len(y) >= n + c, nome
    a = np.linspace(0, np.pi / 2, c)
    out = y[c : c + n].copy()
    out[-c:] = out[-c:] * np.cos(a[:, None]) + y[:c] * np.sin(a[:, None])
    return nivel(np.roll(out, c // 2, axis=0), db, pico)


def inserir(mix, y, quando, ganho=1, pan=0):
    i = round(quando * SR)
    y = y[: len(mix) - i]
    mix[i : i + len(y)] += y * ganho * np.sqrt([1 - pan, 1 + pan])


def gravar(nome, y):
    assert np.max(np.abs(y)) < 0.95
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
            str(DEST / (nome + ".mp3")),
        ],
        input=y.astype("<f4").tobytes(),
        check=True,
    )
    print(
        nome,
        round(len(y) / SR, 2),
        "RMS",
        round(20 * np.log10(rms(y)), 2),
        "pico",
        round(20 * np.log10(abs(y).max()), 2),
        flush=True,
    )


# O riacho fica mais próximo à direita. As copas ocupam uma banda mais grave.
queda = loop("cascade", 7, 60, (120, 3200), -34, -19)
riacho = loop("creek", 4, 60, (230, 4000), -35, -20)
copas = loop("trees", 32, 60, (130, 1050), -39, -25)
gravar("nubi", queda * np.sqrt([1.04, 0.96]) + riacho * np.sqrt([0.72, 1.28]) + copas)
del queda, riacho, copas
ler.cache_clear()


# Neve de campo, sem o golpe das cargas de neve ou estalos de galhos.
# A mediana temporal limita os transientes sem apagar a textura da gravação.
def neve_suave():
    from scipy.ndimage import median_filter, gaussian_filter1d

    y = trecho("snow", 92, 44, (260, 3100))
    saida = []
    for canal in y.T:
        f, t, z = signal.stft(canal, SR, nperseg=1024, noverlap=768)
        mag = np.abs(z)
        teto = median_filter(mag, size=(3, 27), mode="reflect") * 1.84
        ganho = gaussian_filter(np.minimum(1, teto / (mag + 1e-10)), (0.6, 1.2))
        _, x = signal.istft(z * ganho, SR, nperseg=1024, noverlap=768)
        saida.append(x[: len(y)])
    y = np.stack(saida, axis=1)
    blocos = y.reshape(-1, 320, 2)
    energia = np.sqrt(np.mean(blocos**2, axis=(1, 2)))
    ganho = gaussian_filter1d((np.median(energia) / (energia + 1e-10)) ** 0.76, 6)
    y = (blocos * ganho[:, None, None]).reshape(-1, 2)
    a = np.linspace(0, np.pi / 2, 4 * SR)[:, None]
    y[-4 * SR :] = y[-4 * SR :] * np.cos(a) + y[: 4 * SR] * np.sin(a)
    return nivel(y[4 * SR :], -34, -23)


gravar("drackar", neve_suave())
ler.cache_clear()


# Chamado real de raposa-vermelha. S3 de Frey et al. (CC BY 4.0).
# Mantém a duração e a entonação. Atenua o harmônico agudo.
def raposa():
    dados = sp.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(SRC / "fox-low.wav"),
            "-ar",
            str(SR),
            "-ac",
            "2",
            "-f",
            "f32le",
            "-",
        ]
    )
    y = np.frombuffer(dados, "<f").reshape(-1, 2).astype(float)
    y = signal.sosfiltfilt(
        signal.butter(3, [320, 1180], fs=SR, btype="bandpass", output="sos"), y, axis=0
    )
    return nivel(fade(y, 0.21), -28, -17)


gravar("fauna-raposa-suave", raposa())


# Abertura e saída suaves sobre os chamados inteiros. A cauda é feita só
# com a gravação original, simulando reflexões discretas da paisagem.
def distancia(y, db, teto, pre=0.12):
    seco = fade(y, pre)
    ar = np.zeros((len(y) + round(SR * 0.36), 2))
    inserir(ar, seco, 0)
    for dt, g, pan in [
        (0.064, 0.088, -0.28),
        (0.113, 0.052, 0.26),
        (0.194, 0.027, -0.15),
        (0.29, 0.015, 0.2),
    ]:
        inserir(ar, seco, dt, g, pan)
    return nivel(ar, db, teto)


# Pios graves e espaçados da coruja. O segundo tem uma resposta mais distante.
def pio(inicio, d):
    y = limpar(trecho("owlmale", inicio, d, (225, 980)), 0.84)
    return nivel(fade(y, 0.085), -28, -15)


a = pio(2.48, 0.71)
b = pio(6.60, 0.81)
par = np.zeros((round(1.52 * SR), 2))
inserir(par, a, 0)
inserir(par, b, 0.68, 0.58, 0.10)
gravar("fauna-coruja", distancia(b, -25, -13))
gravar("fauna-coruja-2", distancia(par, -26, -14))
gravar("fauna-coruja-3", distancia(a, -25.7, -14))
ler.cache_clear()

# Frases distintas de melro. Cada uma acompanha uma ave visível.
for i, (inicio, d) in enumerate([(4.86, 1.65), (14.54, 1.51), (16.04, 1.24), (27.19, 1.19)], 1):
    y = limpar(trecho("songbird", inicio, d, (1050, 5150)), 0.8)
    gravar("fauna-bando-" + str(i), distancia(y, -29, -15))
ler.cache_clear()

for i, a in enumerate([20.04, 22.37], 1):
    gravar("fauna-coelho-" + str(i), sonoro("rabbitvoice", a, 0.73, (355, 2450), -26, -14, 0.93))
gravar("fauna-coelho-comendo", sonoro("rabbit", 11.76, 1.38, (560, 3800), -30, -18, 0.97))
for i, a in enumerate([1.31, 5.09], 1):
    gravar("fauna-cerva-" + str(i), sonoro("deer", a, 0.59, (800, 4300), -26.5, -14, 0.97))
for i, (a, d) in enumerate([(4.62, 3.42), (33.1, 2.7)], 1):
    gravar("fauna-ave-fadas-" + str(i), sonoro("songbird", a, d, (950, 6500), -28, -15, 0.88))
# Pequenos chamados do próprio beija-flor, junto a cada visita.
origem = ler(str((DEST / "fauna-beija-flor").resolve()))
for i, a in enumerate([0.65, 2.35], 1):
    y = origem[round(a * SR) : round((a + 1.32) * SR)]
    gravar("fauna-nectar-" + str(i), nivel(fade(y, 0.1), -27, -14))
