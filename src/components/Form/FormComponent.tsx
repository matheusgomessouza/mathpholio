"use client";

import { useId } from "react";
import { FieldErrors, SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ContactSchema, FIELD_MAX } from "@/components/Form/types/types";
import { useCity } from "@/context/CityContext";
import { useSendEmail } from "@/hooks/queries/useSendEmail";
import type { ContactFormProps } from "@/types/interfaces";
import { contact } from "@/variables/data";
import styles from "./Form.module.css";

// Company is optional, but a value over FIELD_MAX.company still blocks the submit, so it must be named too.
const summed = ["name", "email", "company", "message"] as const;

function summary(errors: FieldErrors<ContactFormProps>) {
  const labels = summed
    .filter((field) => errors[field])
    .map((field) => contact.fields[field]);
  if (!labels.length) return "";
  const verb = labels.length > 1 ? contact.needsMany : contact.needsOne;
  return labels.join(", ") + verb;
}

export function FormComponent() {
  const id = useId();
  const city = useCity();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitted },
  } = useForm<ContactFormProps>({
    resolver: zodResolver(ContactSchema),
    reValidateMode: "onSubmit",
    defaultValues: {
      name: "",
      email: "",
      company: "",
      topic: contact.topics[0],
      message: "",
    },
  });

  const {
    mutate: sendEmail,
    isPending,
    isError,
    isSuccess,
  } = useSendEmail(() => {
    reset();
    city.api.pulse();
    city.api.flash();
  });

  // EmailJS reads the fields from the form element, so the submit event gives it. React clears
  // currentTarget before the async validation ends, and target keeps the form.
  const onSubmit: SubmitHandler<ContactFormProps> = (_data, event) => {
    sendEmail(event?.target instanceof HTMLFormElement ? event.target : null);
  };

  const invalid = (field: keyof ContactFormProps) =>
    isSubmitted ? Boolean(errors[field]) : undefined;

  const message = summary(errors) || (isError ? contact.failed : "");

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className={styles.row}>
        <p className={styles.field}>
          <label htmlFor={`${id}name`}>{contact.fields.name}</label>
          <input
            id={`${id}name`}
            required
            maxLength={FIELD_MAX.name}
            autoComplete="name"
            aria-invalid={invalid("name")}
            {...register("name")}
          />
        </p>
        <p className={styles.field}>
          <label htmlFor={`${id}email`}>{contact.fields.email}</label>
          <input
            id={`${id}email`}
            type="email"
            required
            maxLength={FIELD_MAX.email}
            autoComplete="email"
            aria-invalid={invalid("email")}
            {...register("email")}
          />
        </p>
      </div>
      <p className={styles.field}>
        <label htmlFor={`${id}company`}>
          {contact.fields.company} <small>{contact.fields.optional}</small>
        </label>
        <input
          id={`${id}company`}
          maxLength={FIELD_MAX.company}
          autoComplete="organization"
          aria-invalid={invalid("company")}
          {...register("company")}
        />
      </p>
      <p className={styles.field}>
        <label htmlFor={`${id}topic`}>{contact.fields.topic}</label>
        <select id={`${id}topic`} {...register("topic")}>
          {contact.topics.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </p>
      <p className={styles.field}>
        <label htmlFor={`${id}message`}>{contact.fields.message}</label>
        <textarea
          id={`${id}message`}
          rows={5}
          required
          minLength={10}
          maxLength={FIELD_MAX.message}
          aria-invalid={invalid("message")}
          {...register("message")}
        />
      </p>
      <p className={styles.err} role="alert">
        {message}
      </p>
      <button className="btn" type="submit" disabled={isPending}>
        {isPending ? contact.sending : contact.submit}
      </button>
      {isSuccess && (
        <div className={styles.done} role="status">
          <p>{contact.sent}</p>
        </div>
      )}
    </form>
  );
}
