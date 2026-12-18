import { FaCheckCircle, FaLinkedinIn, FaEnvelope } from 'react-icons/fa'
import officeImg from '../../assets/images/about-office.jpg'
import { company } from '../../data/company'
import { team } from '../../data/team'
import './About.css'

const highlights = [
  'Authorised channel partner of 15+ leading banks & NBFCs',
  'Presence across 100+ locations in India',
  'Transparent process with zero hidden charges',
  'Dedicated relationship manager for every customer',
]

const initials = (name) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)

export default function About() {
  return (
    <section id="about" className="section section--light about">
      <div className="container">
        <div className="about__profile">
          <div className="about__media reveal">
            <img src={officeImg} alt="MoneyZone Financial Services corporate office" width="960" height="800" loading="lazy" />
            <div className="about__exp">
              <strong>10+</strong>
              <span>Years of Trust</span>
            </div>
          </div>
          <div className="about__content reveal">
            <span className="section-tag">Company Profile</span>
            <h2 className="section-title">
              About <span>{company.shortName}</span>
            </h2>
            <p className="about__lead">{company.tagline}</p>
            <p>
              {company.name} is a leading loan distribution and financial advisory company helping individuals and
              businesses find the right financial products. From personal loans and home loans to credit cards and
              business funding, we partner with India&apos;s top banks and NBFCs to bring you the best offers with
              the fastest approvals.
            </p>
            <ul className="about__list">
              {highlights.map((item) => (
                <li key={item}>
                  <FaCheckCircle /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div id="team" className="about__team">
          <div className="section-header reveal">
            <span className="section-tag">Leadership</span>
            <h2 className="section-title">
              Our <span>Team</span>
            </h2>
            <p className="section-subtitle">Experienced professionals committed to your financial success.</p>
          </div>
          <div className="team__grid">
            {team.map((member) => (
              <article key={member.id} className="team-card reveal">
                <div className="team-card__avatar" aria-hidden="true">
                  {member.image ? <img src={member.image} alt="" /> : initials(member.name)}
                </div>
                <h3>{member.name}</h3>
                <span className="team-card__role">{member.role}</span>
                <p>{member.bio}</p>
                <div className="team-card__social">
                  <a href="#" aria-label={`${member.name} on LinkedIn`}>
                    <FaLinkedinIn />
                  </a>
                  <a href={`mailto:${company.email}`} aria-label={`Email ${member.name}`}>
                    <FaEnvelope />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
