/** Restarts the CSS animations of `parts` each time the pointer enters `trigger`, unless they are still running. */
export function replayOnHover(trigger: Element, parts: (HTMLElement | SVGElement)[]) {
	trigger.addEventListener('pointerenter', () => {
		if (parts.some((part) => part.getAnimations().some((animation) => animation.playState === 'running'))) return;

		for (const part of parts) part.style.animation = 'none';
		trigger.getBoundingClientRect();
		for (const part of parts) part.style.animation = '';
	});
}
