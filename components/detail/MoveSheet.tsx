import React from 'react';
import { Banner, ListRow, Sheet } from '../ui';
import { banners } from '../../constants/copy';

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Where the files are now, already friendly (no storage root). */
  currentFolder: string;
  busy: boolean;
  error: string | null;
  /** Offer "انتخاب دوبارهٔ پوشه" beside the error. */
  pickAgain?: boolean;
  onDefault: () => void;
  onPick: () => void;
}

/** Destination chooser for "جابه‌جایی به…". */
export function MoveSheet({ visible, onClose, currentFolder, busy, error, pickAgain, onDefault, onPick }: Props) {
  return (
    <Sheet visible={visible} onClose={onClose} title="جابه‌جایی به…" subtitle={`اکنون در ${currentFolder}`}>
      {error ? <Banner tone="danger" title={banners.detail.moveFailed.title} body={error} actionLabel={pickAgain ? 'انتخاب دوبارهٔ پوشه' : undefined} onAction={pickAgain ? onPick : undefined} /> : null}
      <ListRow title="Download/Maglev (پیش‌فرض)" icon="folder" disabled={busy} onPress={onDefault} />
      <ListRow title="انتخاب پوشه" icon="move" disabled={busy} onPress={onPick} />
    </Sheet>
  );
}
