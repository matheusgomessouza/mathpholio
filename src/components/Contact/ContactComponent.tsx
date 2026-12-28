import { FormComponent } from "@/components/Form/FormComponent";
import { contact } from "@/variables/data";
import styles from "./Contact.module.css";

export function ContactComponent() {
  return (
    <footer className={styles.footer} id="contact" data-spec="contact">
      <div className="wrap">
        <div className={`${styles.contact} panel`}>
          <div className={styles.intro}>
            <h2>{contact.title}</h2>
            <p className={styles.lead}>{contact.lead}</p>
            <a className={styles.mail} href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
            <div className={styles.links}>
              {contact.links.map((link) => (
                <a key={link.label} href={link.href}>
                  {link.label} <span>{contact.linkMark}</span>
                </a>
              ))}
            </div>
          </div>
          <FormComponent />
        </div>
        <div className={styles.fine}>
          {contact.fine.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
      </div>
    </footer>
  );
}
