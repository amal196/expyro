import { useState } from 'react';
import Icon from './Icon.jsx';

export default function PasswordInput({ label, ...props }) {
  const [show, setShow] = useState(false);
  const id = `field-${props.name}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password">
        <input id={id} {...props} type={show ? 'text' : 'password'} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
          <Icon name={show ? 'eyeOff' : 'eye'} />
        </button>
      </div>
    </div>
  );
}
