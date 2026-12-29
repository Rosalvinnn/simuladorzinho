const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ /g, "-");

export default function Crest({ team }) {
  return (
    <img className="crest" src={`/escudos/${slug(team)}.png`} alt="" loading="lazy"
      onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
  );
}