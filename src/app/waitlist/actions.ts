const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type State = {
  success: boolean;
  message: string | null;
};

export async function addToWaitlistAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const email = formData.get('email');
  const honeypot = formData.get('website');

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
    return { success: false, message: 'Invalid email address.' };
  }

  const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL;

  if (!scriptUrl) {
    return {
      success: false,
      message: 'The waitlist is not open yet. Please email us at thevisibleclinic@gmail.com instead.',
    };
  }

  try {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      // Apps Script web apps do not answer CORS preflight, so the request must stay a simple text/plain POST.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        site: 'visible-clinic',
        form: 'waitlist',
        email: email.trim(),
        website: typeof honeypot === 'string' ? honeypot : '',
      }),
    });

    if (!response.ok) {
      throw new Error(`Waitlist request failed with status ${response.status}.`);
    }

    const result = await response.json();

    if (result?.ok !== true) {
      throw new Error(result?.error || 'Failed to add to waitlist.');
    }

    return { success: true, message: 'You have been added to the waitlist.' };
  } catch (error) {
    console.error('Error adding to waitlist:', error);
    return {
      success: false,
      message: 'We could not add you to the waitlist. Please try again or email us at thevisibleclinic@gmail.com.',
    };
  }
}
