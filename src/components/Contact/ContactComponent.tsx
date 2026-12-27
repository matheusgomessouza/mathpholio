import { FormComponent } from "@/components/Form/FormComponent";
import { contact } from "@/variables/data";

export function ContactComponent() {
  return (
    <footer id="contact" data-spec="contact">
      <div className="wrap">
        <h2>{contact.title}</h2>
        <FormComponent />
      </div>
    </footer>
  );
}
