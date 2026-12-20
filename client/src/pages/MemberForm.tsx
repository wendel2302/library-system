import { FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import FormField from '../components/FormField';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import { useFetch } from '../hooks/useFetch';
import { ApiError, membersApi } from '../services/api';
import type { Member, MemberInput } from '../types';

type FormErrors = Partial<Record<keyof MemberInput, string>>;

const emptyValues: MemberInput = { name: '', email: '', student_id: '', phone: '' };

function validate(v: MemberInput): FormErrors {
  const errors: FormErrors = {};
  if (v.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) errors.email = 'Enter a valid email address';
  if (!/^[A-Za-z0-9-]{4,20}$/.test(v.student_id.trim())) errors.student_id = 'Student ID must be 4-20 letters, digits or hyphens';
  if (v.phone.trim() && !/^[0-9+\-\s]{7,20}$/.test(v.phone.trim())) errors.phone = 'Phone number must be 7-20 digits';
  return errors;
}

export default function MemberForm() {
  const { id } = useParams();
  const memberId = id ? Number(id) : null;
  const loaded = useFetch<Member | null>(() => (memberId ? membersApi.get(memberId) : Promise.resolve(null)), [memberId]);

  if (memberId && loaded.loading) return <Loading />;
  if (memberId && loaded.error) return <ErrorMessage message={loaded.error} onRetry={loaded.reload} />;

  const initial: MemberInput = loaded.data
    ? { name: loaded.data.name, email: loaded.data.email, student_id: loaded.data.student_id, phone: loaded.data.phone ?? '' }
    : emptyValues;

  return <MemberFormFields memberId={memberId} initial={initial} />;
}

interface MemberFormFieldsProps {
  memberId: number | null;
  initial: MemberInput;
}

function MemberFormFields({ memberId, initial }: MemberFormFieldsProps) {
  const navigate = useNavigate();
  const [values, setValues] = useState<MemberInput>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (field: keyof MemberInput) => (e: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      if (memberId) await membersApi.update(memberId, values);
      else await membersApi.create(values);
      navigate('/members');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors as FormErrors);
        setFormError(err.message);
      } else {
        setFormError('Something went wrong');
      }
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title={memberId ? 'Edit member' : 'Add member'} />
      <form className="card form" onSubmit={onSubmit} noValidate>
        {formError && <ErrorMessage message={formError} />}
        <FormField label="Full name" htmlFor="name" error={errors.name}>
          <input id="name" value={values.name} onChange={set('name')} />
        </FormField>
        <div className="form-row">
          <FormField label="Student ID" htmlFor="student_id" error={errors.student_id}>
            <input id="student_id" value={values.student_id} onChange={set('student_id')} />
          </FormField>
          <FormField label="Email" htmlFor="email" error={errors.email}>
            <input id="email" type="email" value={values.email} onChange={set('email')} />
          </FormField>
          <FormField label="Phone (optional)" htmlFor="phone" error={errors.phone}>
            <input id="phone" value={values.phone} onChange={set('phone')} />
          </FormField>
        </div>
        <div className="form-actions">
          <Link to="/members" className="btn">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : memberId ? 'Save changes' : 'Add member'}
          </button>
        </div>
      </form>
    </>
  );
}
