import {createNoxWidget} from './nox-widget.js';
import {createPublicFAQ} from './public-faq.js';
const widget=createNoxWidget({surface:'course',adapter:createPublicFAQ('course')});
widget.host.dataset.theme='light';
