import * as interfaces from "@/types/interfaces";

export function TextAreaComponent({
  name,
  register,
  error,
  placeholder,
}: interfaces.FormFieldProps) {
  return (
    <>
      <textarea
        {...register(name, { required: true })}
        className={
          error
            ? "border-danger bg-color-five text-color-eight placeholder:text-color-one focus-visible:outline-focus min-h-[220px] rounded-lg border p-3 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            : "border-color-two bg-color-five text-color-eight placeholder:text-color-one focus-visible:outline-focus min-h-[220px] rounded-lg border p-3 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        }
        placeholder={placeholder}
      ></textarea>
      {error && (
        <span className="font-sans font-bold text-red-500">
          {error.message}
        </span>
      )}
    </>
  );
}
