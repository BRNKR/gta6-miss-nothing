// Pictograms: Phosphor Icons, fill weight (MIT licence). Imported as raw SVG so nothing is fetched at runtime.
import car from '@phosphor-icons/core/assets/fill/car-fill.svg?raw';
import weapon from '@phosphor-icons/core/assets/fill/crosshair-fill.svg?raw';
import money from '@phosphor-icons/core/assets/fill/money-fill.svg?raw';
import mission from '@phosphor-icons/core/assets/fill/flag-fill.svg?raw';
import collectible from '@phosphor-icons/core/assets/fill/cards-fill.svg?raw';
import hideout from '@phosphor-icons/core/assets/fill/vault-fill.svg?raw';
import other from '@phosphor-icons/core/assets/fill/shapes-fill.svg?raw';
import check from '@phosphor-icons/core/assets/fill/check-fill.svg?raw';
import warning from '@phosphor-icons/core/assets/fill/warning-fill.svg?raw';
import clock from '@phosphor-icons/core/assets/fill/clock-fill.svg?raw';
import sun from '@phosphor-icons/core/assets/fill/sun-horizon-fill.svg?raw';
import down from '@phosphor-icons/core/assets/fill/caret-down-fill.svg?raw';
import left from '@phosphor-icons/core/assets/fill/caret-left-fill.svg?raw';
import right from '@phosphor-icons/core/assets/fill/caret-right-fill.svg?raw';
import close from '@phosphor-icons/core/assets/fill/x-fill.svg?raw';
import search from '@phosphor-icons/core/assets/fill/magnifying-glass-fill.svg?raw';
import gear from '@phosphor-icons/core/assets/fill/sliders-fill.svg?raw';
import copy from '@phosphor-icons/core/assets/fill/copy-fill.svg?raw';
import eye from '@phosphor-icons/core/assets/fill/eye-fill.svg?raw';

export const icons = {
	car, weapon, money, mission, collectible, hideout, other,
	check, warning, clock, sun, down, left, right, close, search, gear, copy, eye
};

export type IconName = keyof typeof icons;

export const statusIcon = {
	now: 'warning',
	later: 'clock',
	anytime: 'sun',
	missed: 'close',
	done: 'check'
} as const satisfies Record<string, IconName>;
