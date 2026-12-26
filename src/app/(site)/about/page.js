'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useLang } from '@/hooks/useLang'
import { localizedField } from '@/lib/i18n-helpers'
import Contact from '@/components/inn/Contact'

const cats = [['甜枣', 'tianzao'], ['雪宝', 'xuebao'], ['三塔', 'santa']]

export default function AboutPage() {
  const { lang, t } = useLang()
  const zh = lang === 'zh'
  const [home, setHome] = useState(null)
  const [about, setAbout] = useState(null)

  useEffect(() => {
    fetch('/api/home').then(r => r.json()).then(setHome).catch(console.error)
    fetch('/api/about').then(r => r.json()).then(setAbout).catch(console.error)
  }, [])

  if (!home) return <p className="site-page-reading">…</p>
  const [intro, ...paragraphs] = localizedField(home, 'bio', lang).split(/\n\s*\n/)
  const extra = localizedField(about, 'bio', lang)
  if (extra && !['关于我', 'About Me', t('about.bio')].includes(extra)) paragraphs.push(extra)
  const leisure = paragraphs.findIndex(p => /工作之外|in addition to work/i.test(p))
  const tags = zh ? ['INTJ-A', '摩羯', '宅', '铲屎官', '王者荣耀']
    : ['INTJ-A', 'Capricorn', 'Homebody', 'Cat parent', 'Honor of Kings']

  return <article className="inn-folio inn-about">
    <header>
      <div>
        <p className="inn-script">{zh ? '关于我' : 'About me'}</p>
        <h1>{localizedField(home, 'name', lang)} <small>{home.nameZh}</small></h1>
        <p>{localizedField(home, 'title', lang)}</p>
        <ul>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
      </div>
      <div className="inn-cats">
        {cats.map(([name, file]) => <figure key={file}>
          <Image src={'/assets/cats/v2/' + file + '.png'} alt="" width={164} height={164} />
          <figcaption>{name}</figcaption>
        </figure>)}
      </div>
    </header>
    <blockquote>{intro}</blockquote>
    {paragraphs.length > 0 && <section>
      <h2>{zh ? '做产品这件事' : 'Building software'}</h2>
      <div>{paragraphs.slice(0, leisure < 0 ? undefined : leisure).map((p, i) => <p key={i}>{p}</p>)}
        <Link className="inn-textlink" href="/projects">{zh ? '看看我的作品' : 'Explore my work'} ↗</Link>
      </div>
    </section>}
    {leisure >= 0 && <section>
      <h2>{zh ? '工作之外' : 'Off the clock'}</h2>
      <div>{paragraphs.slice(leisure).map((p, i) => <p key={i}>{p}</p>)}
        <Link className="inn-textlink" href="/library">{zh ? '读小说，玩游戏' : 'Stories and games'} ↗</Link>
      </div>
    </section>}
    <footer><Contact>{zh ? '和我聊聊' : 'Get in touch'} ↗</Contact></footer>
  </article>
}
