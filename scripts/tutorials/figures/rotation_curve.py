# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC

"""The figure the plot-import tutorial brings in: rotation-curve.svg.

A made-up spiral galaxy's rotation curve, drawn as matplotlib draws a figure
by default: measured speeds with error bars, what the stars and gas alone
would give, and a fit with a dark halo added.

  python3 scripts/tutorials/figures/rotation_curve.py
"""

import pathlib

import matplotlib
matplotlib.use('svg')
import matplotlib.pyplot as plt
import numpy as np

plt.rcParams['svg.hashsalt'] = 'parallax'  # the same ids each run

r = np.linspace(0.5, 30, 120)
# Stars and gas: an exponential disk's speed, falling off past its peak
disk = 155 * np.sqrt(r / 4.0) * np.exp(-r / 14.0) * (1 + 0.15 * np.exp(-r / 2))
# A dark halo's speed, rising to a plateau
halo = 140 * np.sqrt(1 - np.arctan(r / 5.0) / (r / 5.0))
total = np.sqrt(disk ** 2 + halo ** 2)

rng = np.random.default_rng(7)
ro = np.arange(2, 30, 2.0)
vo = np.interp(ro, r, total) + rng.normal(0, 4, ro.size)
err = 5 + 0.25 * ro

fig, ax = plt.subplots(figsize=(6.4, 4.2))
ax.errorbar(ro, vo, yerr=err, fmt='o', color='k', ms=5, capsize=2, label='Measured')
ax.plot(r, disk, '--', color='tab:orange', lw=2, label='Stars and gas')
ax.plot(r, total, '-', color='tab:blue', lw=2, label='With a dark halo')
ax.set_xlim(0, 31)
ax.set_ylim(0, 240)
ax.set_xlabel('Radius (kpc)')
ax.set_ylabel('Orbital speed (km/s)')
ax.set_title('A spiral galaxy’s rotation curve')
ax.legend(loc='lower right')
fig.tight_layout()
fig.savefig(pathlib.Path(__file__).with_name('rotation-curve.svg'), metadata={'Date': None})
