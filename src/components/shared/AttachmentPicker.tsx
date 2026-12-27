import { useState } from 'react';

export function AttachmentPicker({ faculty, add }: { faculty: boolean; add: (names: string[]) => void }) {
  const [error, setError] = useState('');
  const allowed = faculty ? ['csv','jpg','jpeg','png','pdf'] : ['jpg','jpeg','png','heic'];
  const limit = faculty ? 25 : 10;
  function choose(files: FileList) {
    const valid = Array.from(files).filter(f => allowed.includes(f.name.split('.').pop()?.toLowerCase() ?? '') &&
      f.size > 0 && f.size <= limit * 1024 * 1024);
    setError(valid.length < files.length ? 'Skipped unsupported, empty or oversized files.' : '');
    add(valid.map(f => f.name));
  }
  return <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); choose(e.dataTransfer.files); }}
    className="p-5 rounded-xl border-2 border-dashed border-outline-variant text-center cursor-pointer hover:border-brand-blue">
    <span className="block font-semibold text-brand-blue">Choose files or drop them here</span>
    <span className="text-xs">{allowed.join(', ').toUpperCase()} · {limit} MB each · Demo stores filenames only</span>
    <input aria-label="Choose evidence" className="block mt-2 mx-auto text-xs" type="file" multiple
      accept={allowed.map(a => '.' + a).join(',')} onChange={e => { if (e.target.files) choose(e.target.files); e.target.value = ''; }} />
    {error && <span role="alert" className="text-red-700 block mt-2">{error}</span>}
  </label>;
}
