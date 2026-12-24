import { Plus, ArrowUpRight } from 'lucide-react'
import { topics } from '../data/knowledge'
import { urls } from '../data/facts'
export function FAQ() {
  return (
    <section id="questions" className="wrap section">
      <div>
        <h2>Questions</h2>
        <a className="out mt-5" href="#guide">
          Ask the product guide <ArrowUpRight />
        </a>
      </div>
      <div>
        {topics.map(({ title, text, url }) => (
          <details name="faq" key={title}>
            <summary>
              {title}
              <Plus size={20} />
            </summary>
            <p>{text}</p>
            <a href={url} className="out">
              Kyra source <ArrowUpRight />
            </a>
          </details>
        ))}
      </div>
    </section>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="flex flex-wrap justify-between items-start gap-10">
          <a className="brand" href="#top">
            KYRA
          </a>
          {[
            [
              ['Audio Glasses', urls.audio],
              ['Display Glasses', urls.display],
              ['Preorder Audio', urls.pay],
              ['Preorder Display', urls.displayPay],
            ],
            [
              ['Privacy', urls.privacy],
              ['Audio terms', urls.terms],
              ['Display terms', urls.displayPay],
            ],
            [
              ['Instagram · Founder', urls.founder],
              ['LinkedIn', urls.linkedin],
              ['X', urls.x],
            ],
          ].map((group) => (
            <div key={group[0][0]}>
              {group.map(([name, url]) => (
                <a href={url} target="_blank" rel="noreferrer" key={name}>
                  {name} <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
          ))}
        </div>
        <p>
          Independent concept prototype · Unaffiliated with Kyra or AGI Interfaces Inc. Product visuals
          are illustrations. Demos use fictional data.
        </p>
      </div>
    </footer>
  )
}
