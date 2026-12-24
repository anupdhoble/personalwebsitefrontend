import { useState } from 'react';
import { toast } from 'react-toastify';
import '../styles/contact.css'

const emptyForm = { firstName: '', lastName: '', email: '', message: '' };

export default function Contact() {
    const [form, setForm] = useState(emptyForm);
    const [sending, setSending] = useState(false);

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.message.trim()) {
            toast.error("Please write your feedback first");
            return;
        }
        setSending(true);
        try {
            const response = await fetch('https://personalwebsitebackend.onrender.com/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            if (!response.ok) throw new Error('Request failed');
            toast.success("Thanks! Your feedback was sent.");
            setForm(emptyForm);
        } catch (error) {
            console.error("Error sending feedback:", error);
            toast.error("Couldn't send your feedback. Please try again later.");
        }
        setSending(false);
    };
    return(
        <div className='contact'>
             <form onSubmit={handleSubmit}>
            <h1>Feedback/Suggestion Form</h1>
            <fieldset>
                <label htmlFor="first-name">Enter your first name: <input type="text" id="first-name" placeholder="Tony" value={form.firstName} onChange={update('firstName')} maxLength={100} required/></label>
                <label htmlFor="last-name">Enter your last name: <input type="text" id="last-name" placeholder="Stank" value={form.lastName} onChange={update('lastName')} maxLength={100} required/></label>
                <label htmlFor="email">Enter your email: <input type="email" placeholder="stanlee@starkindustries.com" id="email" value={form.email} onChange={update('email')} maxLength={200}/></label>
                
            </fieldset>
            <fieldset>
                <label htmlFor="bio">Feedback/Suggestion:
                <textarea id="bio" name="bio" rows="3" cols="30" placeholder="What a great website..." value={form.message} onChange={update('message')} maxLength={5000} required></textarea>
                </label>
                <input type="submit" className="submitbtn" value={sending ? "Sending..." : "Submit"} disabled={sending} />

            </fieldset>
            <fieldset>
                <h2>Contact Us</h2>
                <label>Email: <a href="mailto:anupdhoble15@gmail.com">anupdhoble15@gmail.com</a></label>
                <label>Instagram: <a href="https://www.instagram.com/anup_dhoble/">@anupdhoble</a></label>
                <label>Linkedin: <a href="https://www.linkedin.com/in/anup-dhoble-b57654228/?originalSubdomain=in">Anup Dhoble</a></label>
                
            </fieldset>
        </form>
        </div>
    )
};
