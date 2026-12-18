
const SUPABASE_URL = "https://pdkwmtxrnnawrlefrxlm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "PASTE_THE_SAME_PUBLISHABLE_KEY_FROM_SCRIPT_JS";

const contactSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const contactForm = document.getElementById("lead-form");
const successMessage = document.querySelector(".form-success");

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const submitButton = contactForm.querySelector(".form-submit");
  const formNote = contactForm.querySelector(".form-note");

  const captchaToken = formData.get("cf-turnstile-response");

  if (!captchaToken) {
    formNote.textContent = "Please complete the I am not a robot verification.";
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";

  const inquiry = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    zip: formData.get("zip"),
    interest: formData.get("interest"),
    description: formData.get("description"),
    consent: contactForm.querySelector(".consent input").checked,
    "cf-turnstile-response": captchaToken
  };

  try {
    const { data, error } = await contactSupabase.functions.invoke(
      "submit-contact-inquiry",
      { body: inquiry }
    );

    if (error || !data?.success) {
      throw new Error(data?.error || "Could not submit your request.");
    }

    contactForm.hidden = true;
    successMessage.hidden = false;

  } catch (error) {
    console.error("Contact form error:", error);
    formNote.textContent = error.message || "Please try again.";
    submitButton.disabled = false;
    submitButton.textContent = "Submit request →";

    if (window.turnstile) {
      window.turnstile.reset();
    }
  }
});
