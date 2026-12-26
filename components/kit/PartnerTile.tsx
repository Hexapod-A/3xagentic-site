// One partner tile for the About page "Our Partners" grid.
// Drop an official logo file into /public/partners/<slug>.svg (or .png/.webp) and set `src`
// in the list on the About page; until then the tile shows the partner name as a wordmark.
type Props = { name: string; src?: string };

export default function PartnerTile({ name, src }: Props) {
  return (
    <div className="elementor-widget elementor-widget-image partner-tile">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} loading="lazy" decoding="async" />
      ) : (
        <span className="partner-wordmark">{name}</span>
      )}
    </div>
  );
}
