import Portfolio from '@/components/Portfolio';

export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
      '@context':'https://schema.org','@type':'Person',
      name:'Mugisha Dear Duvet',alternateName:'Dellyboo',url:'https://dellyboo.github.io',
      image:'https://dellyboo.github.io/assets/avatar.webp',jobTitle:'Software Engineer',
      sameAs:['https://github.com/Dellyboo','https://www.linkedin.com/in/mugisha-dear-duvet-670b78335/'],
      alumniOf:{'@type':'CollegeOrUniversity',name:'Gujarat Technological University'},
      knowsAbout:['Software Engineering','AIoT','Full-stack Development','Mobile Applications','Databases']
    }).replace(/</g,'\\u003c')}} />
    <Portfolio />
  </>;
}
