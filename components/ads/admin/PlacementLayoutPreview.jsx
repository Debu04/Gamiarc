'use client';

import React, { useState } from 'react';
import { AD_FORMATS } from '../../../lib/ads/adConfig';

const TITLES = {
  'left-rail': 'Left side rail',
  'right-rail': 'Right side rail',
  top: 'Mobile top banner',
  bottom: 'Below-game fallback',
};

export function getPlacementDimensions(placement) {
  const format = AD_FORMATS[placement?.formatId];
  return format && Number.isFinite(format.width) && Number.isFinite(format.height)
    ? { width: format.width, height: format.height, label: `${format.width} × ${format.height} px` }
    : { width: null, height: null, label: placement?.formatLabel || 'Responsive format' };
}

function Slot({ placement, onConfigure, overlayClass = '' }) {
  if (!placement) return null;
  const size = getPlacementDimensions(placement);
  const active = Boolean(placement.enabled ?? (placement.slotEnabled && placement.gameEnabled));
  return (
    <button type="button" onClick={() => onConfigure(placement)}
      className={`ga-map-slot ${overlayClass}`}
      style={overlayClass === 'ga-map-rail' && size.width ? { aspectRatio: `${size.width} / ${size.height}` } : undefined}
      aria-label={`Configure ${placement.name}, ${size.label}, ${active ? 'active' : 'paused'}`}>
      <span className="ga-map-slot-label">{TITLES[placement.position] || placement.name}</span>
      <strong>{size.label}</strong>
      <span className={`ga-map-slot-state ${active ? 'is-active' : ''}`}>{active ? 'Active' : 'Paused'}</span>
    </button>
  );
}

export default function PlacementLayoutPreview({ game, placements, onConfigure }) {
  const byPosition = position => placements.find(p => p.position === position);
  const left = byPosition('left-rail'), right = byPosition('right-rail');
  const top = byPosition('top'), bottom = byPosition('bottom');
  const known = new Set(['left-rail', 'right-rail', 'top', 'bottom']);
  const other = placements.filter(p => !known.has(p.position));
  return (
    <section className="ga-placement-map" aria-label="Visual placement map">
      <div className="ga-map-heading">
        <div><h3>Visual ad placement map</h3><p>Select a highlighted ad space to configure it. Illustrative layout; slot dimensions come from the actual placement registry. Artwork previews are scaled proportionally.</p></div>
        <span className="ga-map-key">Ad space</span>
      </div>
      <div className="ga-map-devices">
        <article className="ga-map-device">
          <div className="ga-map-title"><strong>Desktop</strong><span>Wide game layout</span></div>
          <div className="ga-map-browser">
            <div className="ga-map-browser-bar"><span>● ● ●</span><span>gamiarc.com{game.route || ''}</span></div>
            <div className="ga-map-desktop-grid" style={{gridTemplateColumns: `${left ? 'minmax(48px, .66fr)' : ''} minmax(0, 3fr) ${right ? 'minmax(48px, .66fr)' : ''}`.trim()}}>
              {left && <Slot placement={left} onConfigure={onConfigure} overlayClass="ga-map-rail" />}
              <div className="ga-map-game">
                <div className="ga-map-gamebar">GAME CONTROLS</div>
                {game.thumbnail && <img src={game.thumbnail} alt="" />}
                <div className="ga-map-game-label">{game.name}<small>Game area</small></div>
              </div>
              {right && <Slot placement={right} onConfigure={onConfigure} overlayClass="ga-map-rail" />}
            </div>
            {bottom && <div className="ga-map-below"><Slot placement={bottom} onConfigure={onConfigure} /></div>}
          </div>
          <p className="ga-map-note">Side rails require the configured wide-screen breakpoint. The below-game slot is a responsive fallback, not an extra simultaneous rail.</p>
        </article>
        <article className="ga-map-device">
          <div className="ga-map-title"><strong>Mobile</strong><span>Compact game layout</span></div>
          <div className="ga-map-phone">
            <div className="ga-map-gamebar">GAMIARC · SITE HEADER</div>
            {top ? <Slot placement={top} onConfigure={onConfigure} /> : <p className="ga-map-note">No registered mobile top banner.</p>}
            <div className="ga-map-game">
              <div className="ga-map-gamebar">GAME CONTROLS</div>
              {game.thumbnail && <img src={game.thumbnail} alt="" />}
              <div className="ga-map-game-label">{game.name}<small>Game area</small></div>
            </div>
            <div className="ga-map-mobile-nav">Home &nbsp; • &nbsp; Games</div>
          </div>
          <p className="ga-map-note">Only registered mobile positions are shown. Actual delivery depends on viewport and current ad mode.</p>
        </article>
      </div>
      {other.length > 0 && <div className="ga-map-other">{other.map(p => <Slot key={p.placementId} placement={p} onConfigure={onConfigure} />)}</div>}
    </section>
  );
}

export function PlacementCreativePreview({ placement, draft, campaigns = [], creatives = [] }) {
  const size = getPlacementDimensions(placement);
  const campaign = campaigns.find(c => c.id === draft.directCampaignId);
  const campaignCreativeId = placement.devices?.includes('mobile')
    ? campaign?.mobileCreativeId || campaign?.creativeId
    : campaign?.creativeId;
  const campaignCreative = creatives.find(c => c.id === campaignCreativeId);
  const hasCustom = Boolean(draft.customBanner?.imageUrl || draft.customBanner?.title);
  const image = draft.source === 'direct'
    ? (hasCustom ? draft.customBanner?.imageUrl : campaignCreative?.imageUrl) || '' : '';
  const previewTitle = draft.source === 'direct' && hasCustom ? draft.customBanner?.title : null;
  const [natural, setNatural] = useState(null);
  const [failed, setFailed] = useState(false);
  const fixed = Boolean(size.width && size.height);
  const actual = natural?.url === image ? natural : null;
  const mismatch = fixed && actual && Math.abs((actual.width / actual.height) / (size.width / size.height) - 1) > 0.005;
  const lowRes = fixed && actual && (actual.width < size.width || actual.height < size.height);
  const maxWidth = fixed ? Math.min(size.width, 320, size.width * (330 / size.height)) : 320;
  return (
    <div className="ga-size-preview">
      <div className="ga-preview-label"><strong>Creative preview</strong><span>{size.label}</span></div>
      <div className="ga-preview-stage">
        <div className="ga-preview-shape" style={{width: '100%', maxWidth, aspectRatio: fixed ? `${size.width} / ${size.height}` : 'auto', minHeight: fixed ? 0 : 90}}>
          {image && !(failed === image) ? (
            <img src={image} alt={draft.customBanner?.altText || 'Banner preview'} onLoad={e => {
              setNatural({url: image, width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight});
              setFailed(false);
            }} onError={() => setFailed(image)} />
          ) : <div className="ga-preview-placeholder">{size.label}<small>{failed === image ? 'Image could not load' : previewTitle || 'Reserved ad space'}</small></div>}
        </div>
      </div>
      <p className="ga-map-note">{fixed ? `Recommended artwork: ${size.width} × ${size.height} pixels (or a higher-resolution image with the same aspect ratio).` : 'Use artwork suitable for the provider’s responsive format.'} Preview is scaled to fit.</p>
      {actual && <p className="ga-image-size">Image: {actual.width} × {actual.height} px</p>}
      {mismatch && <p className="ga-size-warning" role="status">Aspect ratio differs from the slot. The ad may crop at the edges; choose matching artwork.</p>}
      {lowRes && <p className="ga-size-warning" role="status">The uploaded image is smaller than the recommended slot dimensions and may appear blurry.</p>}
      <p className="ga-map-note">Source: {draft.source} · {draft.slotEnabled ? 'Active' : 'Paused'}</p>
    </div>
  );
}
