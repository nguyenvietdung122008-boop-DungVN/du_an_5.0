import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock3, ExternalLink, GraduationCap, MessageCircle, ImagePlus } from 'lucide-react';
import { courses, type Course, type Lesson } from '../lib/learning';
import { AttachedMedia } from './MediaAttachments';
import type { LessonMedia, MediaAttachments } from '../lib/media';

type LearningProps = {
    initialCourse?: string;
    progress: { lesson: string }[];
    media: LessonMedia[];
    editMedia?: (lesson: string, title: string, attachments: MediaAttachments) => void;
    busy: boolean;
    complete: (lessonId: string) => Promise<boolean>;
    askCommunity: () => void;
};

function LessonQuiz({ quiz }: { quiz: Lesson['quiz'] }) {
    const [selected, setSelected] = useState<number | null>(null);
    const [checked, setChecked] = useState(false);
    const correct = selected === quiz.correct;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (selected !== null) setChecked(true);
    }

    return <form className="lesson-quiz" onSubmit={submit}>
        <fieldset>
            <legend>{quiz.question}</legend>
            {quiz.choices.map((choice, index) => <label className="lesson-choice" key={choice}>
                <input type="radio" name="lesson-answer" value={index} checked={selected === index}
                    onChange={() => { setSelected(index); setChecked(false); }} />
                <span>{choice}</span>
            </label>)}
        </fieldset>
        <button type="submit" className="secondary" disabled={selected === null || checked}>Kiểm tra đáp án</button>
        {checked && <p className="lesson-feedback" data-correct={correct} role="status">
            <strong>{correct ? 'Chính xác.' : 'Chưa đúng.'}</strong> {quiz.explanation}
        </p>}
    </form>;
}

function LessonContent({ lesson, attachments }: { lesson: Lesson; attachments: MediaAttachments }) {
    return <article className="card article lesson-content">
        <section>
            <h2>Mục tiêu</h2>
            <p>{lesson.goal}</p>
        </section>
        {(attachments.image || attachments.video) && <section className="lesson-media">
            <h2>Hình ảnh & video minh họa</h2>
            <AttachedMedia attachments={attachments} title={lesson.title} />
        </section>}
        {lesson.sections.map(section => <section key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>)}
        <section className="lesson-example">
            <h2>{lesson.example.title}</h2>
            <p>{lesson.example.text}</p>
            {lesson.example.code && <pre aria-label="Mã Python mẫu" tabIndex={0}><code>{lesson.example.code}</code></pre>}
            {lesson.example.output && <>
                <h3>Kết quả dự kiến</h3>
                <pre aria-label="Kết quả dự kiến" tabIndex={0}><samp>{lesson.example.output}</samp></pre>
            </>}
        </section>
        <section>
            <h2>Thực hành</h2>
            <ol className="lesson-practice">{lesson.practice.map(step => <li key={step}>{step}</li>)}</ol>
            <details className="lesson-check">
                <summary>Xem cách tự đối chiếu</summary>
                <p>{lesson.check}</p>
            </details>
        </section>
        <section>
            <h2>Câu hỏi tự kiểm tra</h2>
            <LessonQuiz quiz={lesson.quiz} />
        </section>
        {!!lesson.sources?.length && <section className="lesson-sources">
            <h2>Tài liệu tham khảo</h2>
            <ul>{lesson.sources.map(source => <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">{source.label} <ExternalLink size={14} /></a>
            </li>)}</ul>
        </section>}
    </article>;
}

function LessonStatus({ done }: { done: boolean }) {
    return done ? <span className="lesson-done"><Check size={15} /> Đã học</span> : null;
}

export function Learning({ initialCourse, progress, media, editMedia, busy, complete, askCommunity }: LearningProps) {
    const [selection, setSelection] = useState<{ course: Course; index: number } | null>(() => {
        const course = courses.find(item => item.id === initialCourse);
        if (!course) return null;
        const index = course.lessons.findIndex(lesson => !progress.some(entry => entry.lesson === lesson.id));
        return { course, index: Math.max(0, index) };
    });
    const heading = useRef<HTMLHeadingElement>(null);
    const focusOnChange = useRef(false);
    const completed = new Set(progress.map(entry => entry.lesson));

    function selectLesson(course: Course, index: number) {
        if (selection?.course === course && selection.index === index) return;
        focusOnChange.current = true;
        setSelection({ course, index });
    }

    function showCatalog() {
        focusOnChange.current = true;
        setSelection(null);
    }

    useEffect(() => {
        if (!focusOnChange.current) return;
        focusOnChange.current = false;
        heading.current?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [selection]);

    if (selection) {
        const { course, index } = selection;
        const lesson = course.lessons[index];
        const next = course.lessons[index + 1];
        const attachments = media.find(item => item.lesson === lesson.id) ?? {};
        const done = completed.has(lesson.id);

        async function finish() {
            if (await complete(lesson.id)) {
                if (next) selectLesson(course, index + 1);
                else showCatalog();
            }
        }

        return <>
            <button type="button" className="textbutton lesson-catalog-link" onClick={showCatalog} disabled={busy}>
                <ArrowLeft size={16} /> Về lộ trình học
            </button>
            <div className="pagehead"><div>
                <p className="eyebrow">{course.title}</p>
                <h1 ref={heading} tabIndex={-1}>{lesson.title}</h1>
                <p className="lesson-meta"><Clock3 size={16} /> {lesson.minutes} phút · Bài {index + 1} / {course.lessons.length}
                    <LessonStatus done={done} /></p>
            </div></div>
            {editMedia && <div className="lesson-media-manage">
                <button className="secondary" type="button" disabled={busy} onClick={() => editMedia(lesson.id, lesson.title, attachments)}>
                    <ImagePlus size={17} /> Quản lý hình ảnh & video
                </button>
            </div>}
            <LessonContent key={lesson.id} lesson={lesson} attachments={attachments} />
            <div className="lesson-actions">
                {index > 0 && <button type="button" className="secondary" disabled={busy} onClick={() => selectLesson(course, index - 1)}>
                    <ArrowLeft size={16} /> Bài trước
                </button>}
                {done ? <button type="button" className="primary" disabled={busy}
                    onClick={() => next ? selectLesson(course, index + 1) : showCatalog()}>
                    {next ? 'Bài tiếp theo' : 'Về lộ trình học'} <ArrowRight size={16} />
                </button> : <button type="button" className="primary" disabled={busy} onClick={finish}>
                    <Check size={16} /> {busy ? 'Đang lưu…' : 'Hoàn thành bài học'}
                </button>}
            </div>
            <section className="card lesson-outline">
                <h2>Nội dung lộ trình</h2>
                <ol>{course.lessons.map((item, i) => <li key={item.id}>
                    <button type="button" aria-current={i === index ? 'step' : undefined} disabled={busy}
                        onClick={() => selectLesson(course, i)}>
                        <span>{item.title}</span> <LessonStatus done={completed.has(item.id)} />
                    </button>
                </li>)}</ol>
                <a className="textbutton" href={course.source.url} target="_blank" rel="noreferrer">
                    {course.source.label} <ExternalLink size={14} />
                </a>
            </section>
        </>;
    }

    const lessons = courses.flatMap(course => course.lessons);
    const finished = lessons.filter(lesson => completed.has(lesson.id)).length;
    return <>
        <div className="pagehead"><div>
            <h1 ref={heading} tabIndex={-1}>Học tập</h1>
            <p>Học công nghệ bằng ví dụ tiếng Việt, bài thực hành và câu hỏi tự kiểm tra.</p>
        </div></div>
        <section className="learningprogress card" aria-label="Tiến độ học tập">
            <span className="quickicon violet"><GraduationCap size={24} /></span>
            <div><h2>Tiến độ của bạn</h2><p>{finished}/{lessons.length} bài học hoàn thành</p>
                <progress value={finished} max={lessons.length} aria-label="Số bài đã hoàn thành" />
            </div>
            <button type="button" className="textbutton" onClick={askCommunity}>Hỏi cộng đồng <MessageCircle size={16} /></button>
        </section>
        {courses.map(course => {
            const done = course.lessons.filter(lesson => completed.has(lesson.id)).length;
            const next = course.lessons.findIndex(lesson => !completed.has(lesson.id));
            const minutes = course.lessons.reduce((total, lesson) => total + lesson.minutes, 0);
            return <section className="card coursecard learning-course" key={course.id}>
                <img src={course.image} alt="" />
                <div className="course-content">
                    <span className="eyebrow">{course.category}</span>
                    <h2>{course.title}</h2>
                    <p>{course.description}</p>
                    <p className="small">{course.preparation}</p>
                    <p className="small">{course.lessons.length} bài · {minutes} phút · {done}/{course.lessons.length} hoàn thành</p>
                    <details className="course-lessons">
                        <summary>Xem các bài học</summary>
                        <ol>{course.lessons.map((lesson, index) => <li key={lesson.id}>
                            <button type="button" onClick={() => selectLesson(course, index)}>
                                <span>{lesson.title}</span> <LessonStatus done={completed.has(lesson.id)} />
                            </button>
                        </li>)}</ol>
                    </details>
                    <button type="button" className="primary" onClick={() => selectLesson(course, Math.max(next, 0))}>
                        {next === -1 ? 'Ôn tập' : done ? 'Tiếp tục học' : 'Bắt đầu học'} <ArrowRight size={15} />
                    </button>
                </div>
            </section>;
        })}
    </>;
}
