'use strict';

/*
 * Small, dependency-free Snackbar API for LuCI views.
 * Messages are inserted as text, never parsed as HTML. The native LuCI
 * notification system remains untouched.
 */
(function(window, document) {
	var active = [];
	var hosts = Object.create(null);
	var validVariants = [ 'default', 'success', 'warning', 'error' ];
	var validPlacements = [
		'bottom-start', 'bottom-center', 'bottom-end',
		'top-start', 'top-center', 'top-end'
	];

	function createHost(placement) {
		if (hosts[placement])
			return hosts[placement];

		var host = document.createElement('div');
		host.className = 'm3-snackbar-host';
		host.setAttribute('data-placement', placement);
		document.body.appendChild(host);
		hosts[placement] = host;
		return host;
	}

	function removeFromActive(snackbar) {
		var index = active.indexOf(snackbar);
		if (index !== -1)
			active.splice(index, 1);
	}

	function show(options) {
		options = options && typeof options === 'object' ? options : {};
		var message = options.message == null ? '' : String(options.message);
		if (!message.trim())
			return null;

		var actionOptions = options.action && typeof options.action === 'object' ? options.action : null;
		var actionHref = actionOptions && typeof actionOptions.href === 'string' &&
			(/^\//.test(actionOptions.href) || /^https?:\/\//i.test(actionOptions.href));
		var hasAction = !!(actionOptions && typeof actionOptions.label === 'string' &&
			actionOptions.label.trim() && (actionHref || typeof actionOptions.onClick === 'function'));
		var variant = validVariants.indexOf(options.variant) !== -1 ? options.variant : 'default';
		var placement = validPlacements.indexOf(options.placement) !== -1 ? options.placement : 'bottom-start';
		var timeout = typeof options.timeout === 'number' && isFinite(options.timeout)
			? Math.max(0, Math.min(options.timeout, 60000))
			: (hasAction ? 8000 : 5000);
		var dismissible = options.dismissible !== false;
		var host = createHost(placement);
		var snackbar = document.createElement('div');
		var content = document.createElement('div');
		var text = document.createElement('span');
		var actions = document.createElement('div');
		var closeTimer = null;
		var timer = null;
		var startedAt = 0;
		var remaining = timeout;
		var paused = false;
		var closing = false;
		var removed = false;
		var actionButton = null;

		snackbar.className = 'm3-snackbar';
		snackbar.setAttribute('data-variant', variant);
		snackbar.setAttribute('data-layout', options.layout === 'multi-line' ? 'multi-line' :
			(options.layout === 'single-line' ? 'single-line' : 'auto'));
		snackbar.setAttribute('role', variant === 'error' ? 'alert' : 'status');
		snackbar.setAttribute('aria-live', variant === 'error' ? 'assertive' : 'polite');
		snackbar.setAttribute('aria-atomic', 'true');

		content.className = 'm3-snackbar__content';
		text.className = 'm3-snackbar__message';
		text.textContent = message;
		content.appendChild(text);
		actions.className = 'm3-snackbar__actions';

		function clearTimer() {
			if (timer !== null) {
				window.clearTimeout(timer);
				timer = null;
			}
		}

		function remove() {
			if (removed)
				return;
			removed = true;
			if (closeTimer !== null)
				window.clearTimeout(closeTimer);
			clearTimer();
			document.removeEventListener('visibilitychange', onVisibilityChange);
			if (snackbar.parentNode)
				snackbar.parentNode.removeChild(snackbar);
			removeFromActive(snackbar);
		}

		function dismiss(immediate) {
			if (closing || removed)
				return;
			closing = true;
			clearTimer();
			snackbar.classList.add('is-dismissing');
			if (immediate) {
				remove();
				return;
			}
			closeTimer = window.setTimeout(remove, 220);
		}

		function schedule() {
			if (timeout <= 0 || paused || closing || removed || timer !== null)
				return;
			if (remaining <= 0) {
				dismiss(false);
				return;
			}
			startedAt = Date.now();
			timer = window.setTimeout(function() {
				timer = null;
				remaining = 0;
				dismiss(false);
			}, remaining);
		}

		function pause() {
			if (paused || closing || removed)
				return;
			paused = true;
			if (timer !== null) {
				remaining = Math.max(0, remaining - (Date.now() - startedAt));
				clearTimer();
			}
		}

		function resume() {
			if (!paused || closing || removed)
				return;
			paused = false;
			schedule();
		}

		function onVisibilityChange() {
			if (document.hidden)
				pause();
			else
				resume();
		}

		snackbar.addEventListener('transitionend', function(event) {
			if (event.target === snackbar && closing)
				remove();
		});
		snackbar.addEventListener('mouseenter', pause);
		snackbar.addEventListener('mouseleave', resume);
		snackbar.addEventListener('focusin', pause);
		snackbar.addEventListener('focusout', function(event) {
			if (!event.relatedTarget || !snackbar.contains(event.relatedTarget))
				resume();
		});
		document.addEventListener('visibilitychange', onVisibilityChange);

		if (hasAction) {
			if (actionHref) {
				actionButton = document.createElement('a');
				actionButton.href = actionOptions.href;
				actionButton.addEventListener('click', function() { dismiss(false); });
			}
			else {
				actionButton = document.createElement('button');
				actionButton.type = 'button';
				actionButton.addEventListener('click', function() {
					if (closing || typeof actionOptions.onClick !== 'function')
						return;
					actionButton.disabled = true;
					snackbar.setAttribute('aria-busy', 'true');
					var result;
					try {
						result = actionOptions.onClick();
					}
					catch (error) {
						actionButton.disabled = false;
						snackbar.removeAttribute('aria-busy');
						return;
					}
					Promise.resolve(result).then(function(value) {
						if (value !== false)
							dismiss(false);
						else {
							actionButton.disabled = false;
							snackbar.removeAttribute('aria-busy');
						}
				}, function() {
					actionButton.disabled = false;
					snackbar.removeAttribute('aria-busy');
				});
				});
			}
			actionButton.className = 'm3-snackbar__action';
			actionButton.textContent = actionOptions.label;
			actions.appendChild(actionButton);
		}

		if (dismissible) {
			var closeButton = document.createElement('button');
			var closeGlyph = document.createElement('span');
			closeButton.type = 'button';
			closeButton.className = 'm3-snackbar__dismiss';
			closeButton.setAttribute('aria-label', options.dismissLabel || 'Dismiss notification');
			closeGlyph.setAttribute('aria-hidden', 'true');
			closeGlyph.textContent = '\u00d7';
			closeButton.appendChild(closeGlyph);
			closeButton.addEventListener('click', function() { dismiss(false); });
			actions.appendChild(closeButton);
		}

		snackbar.appendChild(content);
		if (actions.childNodes.length)
			snackbar.appendChild(actions);
		host.appendChild(snackbar);
		active.push(snackbar);
		snackbar.dismiss = dismiss;

		while (host.childNodes.length > 3)
			host.firstChild.dismiss(true);

		if (document.hidden)
			paused = true;
		schedule();

		return {
			element: snackbar,
			dismiss: function() { dismiss(false); }
		};
	}

	function dismissAll() {
		active.slice().forEach(function(snackbar) {
			if (typeof snackbar.dismiss === 'function')
				snackbar.dismiss(false);
		});
	}

	window.No0bMaterial3Snackbar = Object.freeze({
		show: show,
		dismissAll: dismissAll
	});
})(window, document);
