export interface FormState {
  status: "idle" | "error" | "success";
  message: string;
  errors: {
    note?: string;
    priority?: string;
  };
  values: {
    note: string;
    priority: string;
  };
}

export const initialReadingFormState: FormState = {
  status: "idle",
  message: "",
  errors: {},
  values: { note: "", priority: "normal" },
};
