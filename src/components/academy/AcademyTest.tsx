"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { ContactFields } from "@/components/forms/ContactFields";
import { SiteLink } from "@/components/site/SiteLink";
import { publicPath } from "@/lib/site-paths";
import { PASS_SCORE, QUESTIONS, gradeTest, type Answers } from "./academy-test";
import styles from "./Academy.module.css";

const TOTAL = QUESTIONS.length;

/**
 * The written test and the application under it: the score goes into the same lead.
 * Who failed sees which recipes to read again, not the answers, or the second try would mean nothing.
 */
export function AcademyTest({ levels, children }: { levels: readonly string[]; children: ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<ReturnType<typeof gradeTest> | null>(null);
  // Names go on the public list only with this tick: the lead carries it, so the team sees the consent.
  const [listed, setListed] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const answered = Object.keys(answers).length;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setResult(gradeTest(answers));
    requestAnimationFrame(() => resultRef.current?.focus());
  };
  const again = () => {
    setAnswers({});
    setResult(null);
    document.getElementById("test")?.scrollIntoView();
  };

  return (
    <>
      <section className={shared.section} id="test" aria-labelledby="ac-test">
        <div className={shared.head}>
          <h2 id="ac-test">Written test for baristas</h2>
          <p>{TOTAL} questions, about 3 minutes. {PASS_SCORE} right answers is a pass. All the answers are in <SiteLink href="/recipes" className="ds-link">our recipes</SiteLink>.</p>
        </div>
        <form onSubmit={submit} className={styles.test}>
          <ol className={styles.questions}>
            {QUESTIONS.map((question) => (
              <li key={question.id}>
                <fieldset disabled={result !== null}>
                  <legend>{question.text}</legend>
                  {question.options.map((option, index) => (
                    <label key={option}>
                      <input type="radio" name={question.id} value={index} required checked={answers[question.id] === index} onChange={() => setAnswers({ ...answers, [question.id]: index })} />
                      <span>{option}</span>
                    </label>
                  ))}
                </fieldset>
              </li>
            ))}
          </ol>
          {!result && (
            <div className={styles.check}>
              <button type="submit" className={`${base.act} ${base.dark}`} data-not-a-button>Check my answers</button>
              <p aria-live="polite">{answered} of {TOTAL} answered</p>
            </div>
          )}
        </form>
        {result && (
          <div ref={resultRef} tabIndex={-1} className={styles.result} role="status">
            <h3>{result.score} of {TOTAL}. {result.passed ? "You passed the written test" : `You need ${PASS_SCORE} to pass`}</h3>
            {result.mistakes.length > 0 && (
              <ul>{result.mistakes.map((question) => (
                <li key={question.id}><span>{question.text}</span> {result.passed ? <strong>{question.options[question.answer]}</strong> : "Read again:"} <SiteLink href={`/recipes/${question.recipe}`} className="ds-link">{question.recipeName}</SiteLink></li>
              ))}</ul>
            )}
            <div className={styles.check}>
              {result.passed
                ? <a href="#apply" className={`${base.act} ${base.dark}`}>Apply for the practical test</a>
                : <button type="button" className={`${base.act} ${base.dark}`} onClick={again} data-not-a-button>Try again</button>}
            </div>
          </div>
        )}
      </section>

      {children}

      <section className={`${shared.section} ${shared.apply}`} id="apply" aria-labelledby="ac-apply">
        <div className={shared.head}>
          <h2 id="ac-apply">Apply to the Academy</h2>
          <p>Choose a level. For the barista level we write to you about the practical test. For the other two we write when the group opens.</p>
        </div>
        <form id="form-academy" className="t-form js-form-proccess" data-success-url={publicPath("/thank-you-form")}>
          <input type="hidden" name="tildaspec-formname" value="Contact Us" />
          <div className={`t-form__inputsbox ${shared.fields}`}>
            <ContactFields />
            <label className={shared.full}><span>Level</span><select name="product">{levels.map((level) => (
              <option key={level} value={`Academy: ${level}${result ? `, written test ${result.score} of ${TOTAL}` : ""}${listed ? ", agrees to be listed as certified" : ""}`}>{level}</option>
            ))}</select></label>
            <label className={shared.full}><span>City, where you work, questions</span><textarea name="text" rows={3} /></label>
            <label className={`${shared.consent} ${shared.full}`}><input type="checkbox" checked={listed} onChange={(event) => setListed(event.target.checked)} /><span>After I get the certificate, show my name, city and café on the list of certified baristas on this site.</span></label>
            <label className={`${shared.consent} ${shared.full}`}><input name="privacy-consent" type="checkbox" value="yes" required /><span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span></label>
            <div className={`js-errorbox-all t-form__errorbox-wrapper ${shared.error} ${shared.full}`} style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
            <button type="submit" className={`${base.act} ${base.dark} ${shared.full}`}>Send</button>
          </div>
          <div className="js-successbox t-form__successbox" style={{ display: "none" }} role="status">Thank you. We will write to you about the next step.</div>
        </form>
      </section>
    </>
  );
}
