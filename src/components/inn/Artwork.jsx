export default function Artwork({ name }) {
  return <span aria-hidden="true" className="inn-art" style={{
    '--day': 'url(/images/inn/' + name + '-day.webp)',
    '--night': 'url(/images/inn/' + name + '-night.webp)',
  }} />
}
