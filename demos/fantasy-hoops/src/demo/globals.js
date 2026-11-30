// The original page loaded jQuery, Bootstrap's JS, Font Awesome, animate.css and the Lato font from CDNs.
// The demo bundles them instead, so the page makes no requests to other hosts.
import jQuery from 'jquery';

window.$ = jQuery;
window.jQuery = jQuery;

require('bootstrap/dist/js/bootstrap.bundle.min.js');
require('@fortawesome/fontawesome-free/css/all.min.css');
require('animate.css/animate.min.css');
require('typeface-lato');
