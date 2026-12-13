import { motion } from 'motion/react'
import { members } from '../../data/members'
import ResponsiveImage from '../../components/media/ResponsiveImage'

export default function TeamSection() {
  const students = members.filter((member) => member.role !== 'Faculty Coordinator')
  const faculty = members.filter((member) => member.role === 'Faculty Coordinator')

  return (
    <section id="team" aria-labelledby="team-title" className="bg-[#F9EEE2] py-24 md:py-32">
      <div className="container-shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="section-label">The committee</p>
            <h2
              id="team-title"
              className="mt-5 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl lg:text-6xl"
            >
              The people behind
              <br />
              <span className="italic text-[#4A6E9B]">the signal.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[0.98rem] leading-8 text-[#42536C]">
              The IEEE ComSoc BMSCE team advances communications technology through student
              engagement, professional development and industry partnership.
            </p>
          </div>
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-[#626B7C]">
            {students.length} office bearers · {faculty.length} faculty coordinator
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((member, index) => (
            <MemberCard
              key={member.id}
              name={member.name}
              role={member.role}
              image={member.image}
              index={index}
            />
          ))}
        </div>

        {faculty.length > 0 && (
          <div className="mt-20">
            <div className="mb-8 flex items-center gap-4">
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.24em] text-[#4A6E9B]">
                Faculty
              </span>
              <span className="h-px flex-1 bg-[#D9CFC0]" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {faculty.map((member, index) => (
                <MemberCard
                  key={member.id}
                  name={member.name}
                  role={member.role}
                  image={member.image}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function MemberCard({
  name,
  role,
  image,
  index,
}: {
  name: string
  role: string
  image: string
  index: number
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-5% 0px' }}
      transition={{
        duration: 0.6,
        delay: Math.min(index * 0.06, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group"
    >
      <div className="relative overflow-hidden border border-[#D9CFC0] bg-[#FFF9F2] p-3">
        <div className="relative overflow-hidden bg-[#EDE4D4]">
          <ResponsiveImage
            src={image}
            alt={`${name}, ${role}`}
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 46vw, 30vw"
            className="aspect-[4/5] w-full object-cover grayscale-[8%] sepia-[5%] transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 font-mono text-[0.5rem] uppercase tracking-[0.18em] text-[#F9EEE2] mix-blend-difference"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <span
          className="pointer-events-none absolute left-5 top-5 h-3 w-3 border-l border-t border-[#4A6E9B]/60"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-5 right-5 h-3 w-3 border-b border-r border-[#4A6E9B]/60"
          aria-hidden="true"
        />
      </div>
      <div className="mt-4 border-t border-[#D9CFC0] pt-4">
        <h3 className="font-display text-2xl leading-tight text-[#1B3157]">{name}</h3>
        <p className="mt-1.5 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-[#4A6E9B]">
          {role}
        </p>
      </div>
    </motion.article>
  )
}
