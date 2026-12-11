import '@testing-library/jest-dom';

global.TextEncoder = global.TextEncoder ?? require('util').TextEncoder;
global.TextDecoder = global.TextDecoder ?? require('util').TextDecoder;
