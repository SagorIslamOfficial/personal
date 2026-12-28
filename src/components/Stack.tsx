import { STACK } from "../data/portfolio";
import { StackIcon } from "./icons";

export default function Stack() {
    return (
        <section id="stack" className="section">
            <div className="section-title">
                <StackIcon />
                <h2>Stack</h2>
            </div>
            <ul className="stack-grid">
                {STACK.map((item) => (
                    <li key={item.name}>
                        <a href={item.href} target="_blank" rel="noopener noreferrer">
                            <img src={item.icon} alt="" width={32} height={32} loading="lazy" decoding="async" />
                            <span>{item.name}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}
