import { Job } from '@/lib/job-utils';
import styles from '@/app/admin/admin.module.css';

type View = 'dashboard' | 'create_job' | 'edit_job' | 'create_project' | 'edit_project';

interface JobFormProps {
  mode: 'create_job' | 'edit_job';
  handleJobSubmit: (e: React.FormEvent<HTMLFormElement>, mode: 'create_job' | 'edit_job') => void;
  setView: (view: View) => void;
  setEditJob: (job: Job | null) => void;
  setStatus: (status: string) => void;
  editJob: Job | null;
  loading: boolean;
  status: string;
}

const TEAMS = ['Team 01 · Research & Engineering', 'Team 02 · Growth & Storytelling'];
const DEFAULT_SECTION_TITLES = ['What you will do', 'You may be a good fit if you', 'InquisLab is for you if', 'What you get'];

export default function JobForm({ mode, handleJobSubmit, setView, setEditJob, setStatus, editJob, loading, status }: JobFormProps) {
  const j = mode === 'edit_job' ? editJob : null;
  const teams = j?.team && !TEAMS.includes(j.team) ? [...TEAMS, j.team] : TEAMS;
  const goBack = () => { setView('dashboard'); setEditJob(null); setStatus(''); };

  return (
    <form onSubmit={(e) => handleJobSubmit(e, mode)} className={styles.adminForm}>
      <div className={styles.formHeader}>
        <button type="button" onClick={goBack} className={styles.backBtn}>← All jobs</button>
        <h2>{mode === 'create_job' ? 'New job' : j?.title}</h2>
      </div>
      {mode === 'edit_job' && <input type="hidden" name="id" value={j?.id} />}

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Basics</h3>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="title">Job title</label>
          <input id="title" type="text" name="title" className={styles.input} required defaultValue={j?.title || ''} />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="summary">Short intro</label>
          <textarea id="summary" name="summary" className={styles.textarea} rows={4} required defaultValue={j?.summary || ''} placeholder="Two or three plain sentences about the role." />
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Where it shows</h3>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="team">Team</label>
            <select id="team" name="team" className={styles.select} defaultValue={j?.team || TEAMS[0]}>
              {teams.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="location">Location</label>
            <input id="location" type="text" name="location" className={styles.input} defaultValue={j?.location || 'Remote · India'} />
          </div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="type">Type</label>
            <input id="type" type="text" name="type" className={styles.input} defaultValue={j?.type || 'Full-time'} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="tag">Badge <span className={styles.labelHint}>shown on the job card, e.g. salary</span></label>
            <input id="tag" type="text" name="tag" className={styles.input} defaultValue={j?.tags?.[0] || 'Work with founders'} />
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Job details</h3>
        <p className={styles.cardHint}>One point per line. Leave a section empty to hide it.</p>
        {[1, 2, 3, 4].map(i => {
          const section = j?.sections?.[i - 1];
          return (
            <div className={styles.sectionBlock} key={i}>
              <input
                type="text"
                name={`secTitle${i}`}
                aria-label={`Section ${i} heading`}
                className={`${styles.input} ${styles.sectionTitleInput}`}
                defaultValue={section?.title || (mode === 'create_job' ? DEFAULT_SECTION_TITLES[i - 1] : '')}
                placeholder={`Section ${i} heading`}
              />
              <textarea
                name={`secBullets${i}`}
                aria-label={`Section ${i} points`}
                className={styles.textarea}
                rows={Math.max(4, (section?.bullets?.length || 0) + 1)}
                defaultValue={section?.bullets?.join('\n') || ''}
                placeholder="One point per line"
              />
            </div>
          );
        })}
      </section>

      {status && <div className={`${styles.statusMsg} ${status.startsWith('✓') ? styles.success : styles.error}`}>{status}</div>}

      <div className={styles.saveBar}>
        <button type="button" onClick={goBack} className={styles.cancelBtn}>Cancel</button>
        <button type="submit" disabled={loading} className={`btn btn-primary ${styles.saveBtn}`}>
          {loading ? 'Saving…' : mode === 'create_job' ? 'Publish job' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
