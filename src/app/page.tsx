'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import styles from './home.module.css';

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out', duration: 1.2 } });

      tl.from(`.${styles.labName}`, { 
        opacity: 0, 
        y: 10,
        delay: 0.1
      })
      .from(`.${styles.coreQuestion}`, { 
        opacity: 0, 
        y: 30,
      }, '-=0.9')
      .from(`.${styles.responseLine}`, { 
        opacity: 0, 
        y: 20,
      }, '-=0.8')
      .from(`.${styles.philosophy}`, { 
        opacity: 0, 
        filter: 'blur(10px)',
      }, '-=0.7');
      
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
    <div className={styles.homeContainer} ref={containerRef}>
      <div className={styles.philosophicalContent}>
        <span className={styles.labName}>InquisLab</span>
        
        <h1 className={styles.coreQuestion}>
          What does curiosity do to humanity?
        </h1>
        
        <p className={styles.responseLine}>
          It builds, questions, and redefines what’s possible.
        </p>

        <p className={styles.philosophy}>
          A relentless search for what <span>matters</span>.
        </p>
      </div>
    </div>

    <section className={styles.about} aria-labelledby="what-we-do">
      <div className={styles.aboutInner}>
        <h2 id="what-we-do">What we do</h2>
        <p>
          When industrial equipment stops, finding out why can take longer than the fix. InquisLab is building software that helps engineering teams find the cause faster, and shows the evidence behind it.
        </p>
        <p>
          We are an early-stage company based in Telangana, India. To talk to us, write to <a href="mailto:admin@inquislab.com">admin@inquislab.com</a>.
        </p>
      </div>
    </section>
    </>
  );
}
