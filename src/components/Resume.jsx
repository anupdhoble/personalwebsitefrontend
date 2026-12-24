import resume from '../assets/documents/Anup_Resume.pdf';
import '../styles/resume.css';


export default function Resume() {
    return (
        <div className="footercorrect">
            <div className="resumecontainer">
                <a className="resumedownload" href={resume} download="Anup_Dhoble_Resume.pdf">Download Resume (PDF)</a>
                <embed src={resume} width="600" height="800" type='application/pdf' />
            </div>

        </div>
    )
}
