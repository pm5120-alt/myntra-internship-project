// Hermes in Expo 52 does not support the Unicode Sets regex syntax used by
// query-string 10. Expo Router 4 only uses stringify with the default format.
function stringify(input, options = {}) {
    if (!input || typeof input !== 'object') return '';
    if (options.arrayFormat && options.arrayFormat !== 'none') throw new Error('Unsupported query array format');
    const keys = Object.keys(input);
    if (options.sort !== false) keys.sort(typeof options.sort === 'function' ? options.sort : undefined);
    function encode(value) {
        const input = String(value);
        let string = '';
        for (let i = 0; i < input.length; i++) {
            const code = input.charCodeAt(i);
            if (code >= 0xd800 && code <= 0xdbff) {
                const next = input.charCodeAt(i + 1);
                if (next >= 0xdc00 && next <= 0xdfff) { string += input[i] + input[++i]; }
                else string += '\uFFFD';
            } else if (code >= 0xdc00 && code <= 0xdfff) string += '\uFFFD';
            else string += input[i];
        }
        if (options.encode === false) return string;
        const encoded = encodeURIComponent(string);
        return options.strict === false ? encoded : encoded.replace(/[!'()*]/g, character => '%' + character.charCodeAt(0).toString(16).toUpperCase());
    }
    const output = [];
    for (const key of keys) {
        const values = Array.isArray(input[key]) ? input[key] : [input[key]];
        for (const value of values) {
            if (value === undefined || (value === null && options.skipNull) || (value === '' && options.skipEmptyString)) continue;
            output.push(value === null ? encode(key) : `${encode(key)}=${encode(value)}`);
        }
    }
    return output.join('&');
}
module.exports = { stringify };
