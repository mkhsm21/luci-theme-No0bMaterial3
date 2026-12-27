'use strict';

/*
 * Enhance LuCI's native RangeSlider without replacing its form logic.
 * Only the visual progress custom property is maintained here; value,
 * change events, validation and submission remain owned by LuCI.
 */
(() => {
	const selector = '.cbi-range-slider > input[type="range"]';

	function updateProgress(slider) {
		const min = slider.min === '' ? 0 : Number(slider.min);
		const max = slider.max === '' ? 100 : Number(slider.max);
		const value = Number(slider.value);
		const span = max - min;
		const progress = Number.isFinite(value) && Number.isFinite(span) && span > 0
			? Math.max(0, Math.min(100, ((value - min) / span) * 100))
			: 0;

		slider.style.setProperty('--no0bmaterial3-slider-progress', progress + '%');
	}

	function scan(node) {
		if (!(node instanceof Element))
			return;

		if (node.matches(selector))
			updateProgress(node);

		node.querySelectorAll(selector).forEach(updateProgress);
	}

	function initialize() {
		scan(document.documentElement);

		document.addEventListener('input', event => {
			const slider = event.target;
			if (slider instanceof HTMLInputElement && slider.matches(selector))
				updateProgress(slider);
		}, true);

		if (typeof MutationObserver === 'function') {
			const observer = new MutationObserver(records => {
				for (const record of records)
					for (const node of record.addedNodes)
						scan(node);
			});

			observer.observe(document.documentElement, {
				childList: true,
				subtree: true
			});
		}
	}

	if (document.readyState === 'loading')
		document.addEventListener('DOMContentLoaded', initialize, { once: true });
	else
		initialize();
})();
