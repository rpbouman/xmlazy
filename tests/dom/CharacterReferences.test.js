import * as xmlazy from '../../src/xmlazy.js';

describe('Numeric character references', () => {
  it('decodes decimal and hexadecimal code points in text without changing the source', () => {
    const source = '&#128512;&amp;&#x20000;';
    const reader = new xmlazy.StaxStringReader(`<r>${source}</r>`);
    reader.next();
    const text = reader.next().value;
    expect(text.nodeValue).toBe('\u{1F600}&\u{20000}');
    expect(text.sourceXml).toBe(source);
  });

  it('decodes supplementary code points in attributes', () => {
    const reader = new xmlazy.StaxStringReader('<r a="&#x1F600;&#131072;"/>');
    expect(reader.next().value.getAttribute('a')).toBe('\u{1F600}\u{20000}');
  });

  it('accepts the boundaries of the XML 1.0 character ranges', () => {
    const refs = '&#9;&#10;&#13;&#32;&#xD7FF;&#xE000;&#xFFFD;&#x10000;&#x10FFFF;';
    const reader = new xmlazy.StaxStringReader(`<r>${refs}</r>`);
    reader.next();
    expect(reader.next().value.data).toBe('\t\n\r \uD7FF\uE000\uFFFD\u{10000}\u{10FFFF}');
  });

  it.each(['&#0;', '&#31;', '&#xD800;', '&#xDFFF;', '&#xFFFE;', '&#xFFFF;', '&#1114112;'])(
    'rejects %s when reading the text', ref => {
      const reader = new xmlazy.StaxStringReader(`<r>${ref}</r>`);
      reader.next();
      const text = reader.next().value;
      expect(() => text.data).toThrow(`Invalid character entity ${ref}`);
    }
  );
});
