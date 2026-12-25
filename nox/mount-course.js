import {createNoxWidget} from './nox-widget.js';
import {createPublicFAQ} from './public-faq.js';
createNoxWidget({surface:'course',adapter:createPublicFAQ('course')});
