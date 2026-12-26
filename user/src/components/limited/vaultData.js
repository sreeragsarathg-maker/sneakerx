import { getTotalStock } from '../../utils/productHelpers.js';

export const VAULT_SPEC_CAPACITY = 50;

const VAULT_META_BY_ID = {
  '4': {
    code: 'VAULT-01',
    serial: '014 / 150',
    releaseWindow: 'ARCHIVE RELEASE // 1985 DNA',
    materialNote:
      'High-cut tumbled leather overlays, wings ankle emblem, and encapsulated Air-Sole cushioning curated strictly for the SneakerX Vault.',
  },
  '47': {
    code: 'VAULT-02',
    serial: '009 / 080',
    releaseWindow: 'MADE IN USA // FLAGSHIP VAULT',
    materialNote:
      'FuelCell sculptural foam paired with ENCAP support rim, premium suede panels, and reflective N insignia in limited vault numbers.',
  },
  '3': {
    code: 'VAULT-03',
    serial: '027 / 200',
    releaseWindow: 'COURT ARCHIVE // TWO-TONE LOCK',
    materialNote:
      'Low-profile varsity blocking in crisp full-grain leather with perforated toe box and heritage rubber pivot cupsole.',
  },
  '2': {
    code: 'VAULT-04',
    serial: '019 / 120',
    releaseWindow: 'TINKER ARCHIVE // VISIBLE AIR',
    materialNote:
      'Signature TPU ribs frame an exposed Air heel window over classic mesh and stitched suede mudguards.',
  },
  '16': {
    code: 'VAULT-05',
    serial: '034 / 180',
    releaseWindow: 'TERRACE ICON // GUM RUBBER',
    materialNote:
      'Supple heritage leather with brushed suede T-toe guard, serrated Three Stripes, and low-profile indoor gum outsole.',
  },
  '74': {
    code: 'VAULT-06',
    serial: '022 / 140',
    releaseWindow: 'TOKYO ARCHIVE // DUAL GEL',
    materialNote:
      'Early-2000s performance runner upper layered over sculpted dual-density GEL impact absorption for gallery street rotation.',
  },
};

/** Resolve collector serial code, release window, craft note, and scarcity metrics for a vault sneaker. */
export function getVaultMetadata(product, index = 0) {
  const numStr = String(index + 1).padStart(2, '0');
  const stock = getTotalStock(product);
  const preset = VAULT_META_BY_ID[String(product?.id)] || {};
  const code = preset.code || `VAULT-${numStr}`;
  const serial = preset.serial || `${String(stock || 12).padStart(3, '0')} / 150`;
  const releaseWindow = preset.releaseWindow || 'PRIVATE ALLOCATION // SNEAKERX VAULT';
  const materialNote =
    preset.materialNote ||
    product?.description ||
    'Individually inspected Limited Edition allocation ships double-boxed with SneakerX authenticity tagging.';
  const fillPercent = Math.max(8, Math.min(100, Math.round((stock / VAULT_SPEC_CAPACITY) * 100)));
  const isLowStock = stock > 0 && stock <= 25;

  return {
    editionNumber: numStr,
    code,
    serial,
    releaseWindow,
    materialNote,
    stock,
    fillPercent,
    isLowStock,
  };
}
