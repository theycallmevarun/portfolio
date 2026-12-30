import { Fragment } from "react";
import { CopyEmail } from "@/components/CopyEmail";
import { Glow } from "@/components/Glow";
import { LocalTime } from "@/components/LocalTime";
import { Sculpture } from "@/components/Sculpture";
import { SmoothScroll } from "@/components/SmoothScroll";
import { about, experience, intro, nav, projects, site, steps, tools } from "@/lib/content";

export default function Home() {
  const [user, host] = site.email.split("@");

  return (
    <>
      <a className="skip" href="#about">
        Skip to content
      </a>
      <Glow />
      <SmoothScroll />
      <nav aria-label="Main">
        {nav.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>

      <header>
        <h1>
          <span className="name">
            {site.name.split(" ").map((word) => (
              <Fragment key={word}>
                <span className="line">
                  <span>{word}</span>
                </span>{" "}
              </Fragment>
            ))}
          </span>
          <em className="role">
            <span className="line">
              <span>software</span>
            </span>{" "}
            <span className="line">
              <span>
                engineer
                <i className="cursor" aria-hidden="true" />
              </span>
            </span>
          </em>
        </h1>
        <Sculpture />
        <p className="intro">{intro}</p>
      </header>

      <main>
        <section id="about">
          <div className="top">
            <h2 className="big">
              I build AI services <em>at Thomson Reuters.</em>
            </h2>
            <p>{about}</p>
          </div>
          {/* Gives the paper its ragged edges. */}
          <svg className="rips" width="0" height="0" aria-hidden="true">
            {[3, 11].map((seed, i) => (
              <filter key={seed} id={`rip-${i}`} x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
                <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="5" seed={seed} />
                <feDisplacementMap in="SourceGraphic" scale="34" xChannelSelector="R" yChannelSelector="G" />
              </filter>
            ))}
          </svg>
          <ol className="steps">
            {steps.map((step) => (
              <li key={step.title}>
                <i aria-hidden="true" />
                <h3>{step.title}</h3>
                {step.does && <p className="does">{step.does}</p>}
                <p>{step.role}</p>
                <p className="when">{step.when}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="experience">
          <h2 className="title">
            What I do <em>at work</em>
          </h2>
          <ul className="did">
            {experience.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="projects">
          <h2 className="title">
            Pet <em>projects</em>
          </h2>
          {projects.map((project) => (
            <article className="feature" key={project.title}>
              <div>
                <h3>{project.title}</h3>
                <p>{project.text}</p>
                {project.url && (
                  <p>
                    <a href={project.url} target="_blank" rel="noopener">
                      See the code
                    </a>
                  </p>
                )}
                <p className="made">{project.made}</p>
              </div>
              {project.steps && (
                <ol className="loop">
                  {project.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
            </article>
          ))}
        </section>

        <section id="tools">
          <h2 className="title">
            What <em>I work with</em>
          </h2>
          <p className="list">{tools}</p>
        </section>

        <section id="contact">
          <div className="top">
            <h2 className="huge">
              Say <em>hello</em>
            </h2>
            <p>
              Hiring, or just want to talk tech? I’d like to hear from you.
              <LocalTime />
            </p>
          </div>
          <div className="scraps">
            <div className="scrap">
              <a href={`mailto:${site.email}`}>
                {user}
                <wbr />@{host}
              </a>
              <CopyEmail email={site.email} />
            </div>
            <a className="scrap dark" href={site.linkedin} target="_blank" rel="noopener">
              LinkedIn
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 18 18 6M8 6h10v10" />
              </svg>
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
