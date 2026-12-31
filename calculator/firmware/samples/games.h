/* SPDX-License-Identifier: MIT */
#ifndef PYRO_GAMES_H
#define PYRO_GAMES_H
#include <stdint.h>
enum PyroGame { BEAM_GROVE = 1, NUMBER_HOP = 2 };
enum PyroKey { REFRESH, RIGHT, DOWN, LEFT, UP, PLAY, UNDO, RETRY, START, TAP = 100 };
extern uint16_t game_screen[240][320];
/* One input, one complete RGB565 frame. No network, file access or OS calls. */
unsigned game_step(unsigned game, unsigned key);
#endif
