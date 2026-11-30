// Demo bar (bottom of the page) and toasts that explain what a button would do in the real app.
import './demo.css';

const PORTFOLIO_URL = '/portfolio';

function ready(fn) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fn);
    } else {
        fn();
    }
}

export function installDemoBar() {
    ready(() => {
        if (document.querySelector('.DemoBar')) {
            return;
        }
        const bar = document.createElement('div');
        bar.className = 'DemoBar';
        bar.innerHTML = '<span><strong>Demo</strong> with made-up players, users and stats.'
            + '<span class="DemoBar__long"> Changes aren\'t saved.</span></span>'
            + `<a href="${PORTFOLIO_URL}">← Portfolio</a>`;
        document.body.appendChild(bar);
        document.body.classList.add('has-DemoBar');
    });
}

let toastTimer = null;

export function showToast(message) {
    ready(() => {
        let toast = document.querySelector('.DemoToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'DemoToast';
            toast.setAttribute('role', 'status');
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('DemoToast--visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('DemoToast--visible'), 4200);
    });
}
