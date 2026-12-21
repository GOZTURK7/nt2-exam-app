import raw from '../../assets/logo.svg?raw';

// The NT2 Prep mark, drawn inline so the theme can reach it: its navy reads poorly on the dark
// page, so the navy parts take the classes styled in index.css (lighter blue in dark mode).
// The same logo.svg is the tab icon and the source of the iPhone icon (npm run icon:make).
const svg = raw
  .replace(/fill="#124B91"/g, 'class="logo-blue-fill"')
  .replace(/stroke="#124B91"/g, 'class="logo-blue-stroke"');

export default function Logo({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`block [&>svg]:w-full [&>svg]:h-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
