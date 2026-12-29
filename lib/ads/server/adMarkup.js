import sanitize from 'sanitize-html';

export function cleanAdCode(html) {
  if (typeof html !== 'string' || html.length > 65536) return '';
  return sanitize(html, {
    allowedTags: ['a', 'img', 'ins', 'span', 'div', 'strong', 'b', 'em', 'br', 'p'],
    allowedAttributes: {
      a: ['href', 'rel', 'target', 'title'],
      img: ['src', 'alt', 'width', 'height'],
      ins: ['class', 'data-ad-client', 'data-ad-slot', 'data-ad-format',
        'data-full-width-responsive', 'data-ad-layout', 'data-ad-layout-key'],
      '*': ['style'],
    },
    allowedClasses: { ins: ['adsbygoogle'] },
    allowedStyles: { '*': {
      display: [/^(block|inline-block|inline|flex)$/],
      width: [/^\d{1,4}(px|%)$/], height: [/^\d{1,4}(px|%)$/],
      'max-width': [/^\d{1,4}(px|%)$/],
      'text-align': [/^(left|center|right)$/],
      color: [/^#[a-f0-9]{3,8}$/i], 'background-color': [/^#[a-f0-9]{3,8}$/i],
    } },
    allowedSchemes: ['https', 'http'],
    allowProtocolRelative: false,
    transformTags: { a: sanitize.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer sponsored' }) },
  });
}
