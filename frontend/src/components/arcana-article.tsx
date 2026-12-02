import styles from "./arcana-article.module.css";

function TextWithLinks({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, index) =>
    /^https?:\/\//.test(part)
      ? <a key={index} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
      : part
  );
}

function SectionText({ text }: { text: string }) {
  return text.split(/\n\n+/).map((block, index) => {
    const lines = block.split("\n");
    const firstItem = lines.findIndex(line => line.startsWith("- "));
    if (firstItem !== -1) {
      return <div key={index}>
        {firstItem > 0 && <p>{lines.slice(0, firstItem).join("\n")}</p>}
        <ul>{lines.slice(firstItem).map((line, item) =>
          <li key={item}><TextWithLinks text={line.replace(/^- /, "")} /></li>
        )}</ul>
      </div>;
    }
    return <p key={index}><TextWithLinks text={block} /></p>;
  });
}

export default function ArcanaArticle({ sections }: { sections: { title: string; text: string }[] }) {
  return <div className={styles.content}>
    {sections.map((section, index) =>
      <section key={section.title} aria-labelledby={`arcana-section-${index}`}>
        <h2 id={`arcana-section-${index}`}>{section.title}</h2>
        <SectionText text={section.text} />
      </section>
    )}
  </div>;
}
