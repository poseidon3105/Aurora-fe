import React from 'react'
import { FolderKanban } from 'lucide-react'
import { Project } from '../../types'

export const ProjectBadge: React.FC<{ project: Project; size?: 'sm' | 'md' }> = ({ project, size = 'md' }) => {
  const dimensions = size === 'sm' ? 'h-6 w-6 rounded-md' : 'h-9 w-9 rounded-xl'
  return <span className={`grid shrink-0 place-items-center text-white ${dimensions}`} style={{ backgroundColor: project.bgColor || '#0052cc' }} title={project.name}>
    <FolderKanban className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5'} strokeWidth={2.25} />
  </span>
}