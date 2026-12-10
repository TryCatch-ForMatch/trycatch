'use client';

import { useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { useSkills } from '@/hooks/api/useSkills';
import { SkillTag } from './SkillTag';
import { normalizeSkillName } from '@/lib/normalize-skill-name';

type SkillSelectorProps = {
  readonly label?: string;
  readonly placeholder?: string;
  readonly selectedSkills: string[];
  readonly errorMessage?: string;
  readonly onAddSkill: (skillId: string) => void;
  readonly onRemoveSkill: (skillId: string) => void;
  readonly allowCreate?: boolean;
  /**
   * `list` (padrão): lista vertical com rolagem e as escolhidas embaixo.
   * `pills`: escolhidas no topo e as disponíveis como pílulas "+ nome",
   * mais compacto (página Meu portfólio, #1006).
   */
  readonly layout?: 'list' | 'pills';
};

export function SkillSelector({
  label = 'Selecionar Skills',
  placeholder = 'Buscar skill...',
  selectedSkills,
  errorMessage,
  onAddSkill,
  onRemoveSkill,
  layout = 'list',
}: SkillSelectorProps) {
  const { allSkills, registerSkills } = useSkills();

  const [search, setSearch] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const creatingRef = useRef(false);
  const inputId = useId();
  const listId = `${inputId}-list`;

  const availableSkills = useMemo(
    () =>
      allSkills.filter(
        (skill) => !!skill.id && !selectedSkills.includes(skill.id)
      ),
    [allSkills, selectedSkills]
  );

  const filteredSkills = useMemo(() => {
    const term = normalizeSkillName(search);

    if (!term) {
      return availableSkills;
    }

    return availableSkills.filter((skill) =>
      skill.normalizedName?.includes(term)
    );
  }, [availableSkills, search]);

  const canCreate = filteredSkills.length === 0 && !!search.trim();

  const handleCreateSkill = async () => {
    const name = search.trim();

    if (!name || creatingRef.current) return;

    creatingRef.current = true;
    setIsCreating(true);

    try {
      const skill = await registerSkills({ name });

      onAddSkill(skill.id);
      setSearch('');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao criar skill.'));
    } finally {
      creatingRef.current = false;
      setIsCreating(false);
    }
  };

  const handleSelectSkill = (skillId: string) => {
    onAddSkill(skillId);
    setSearch('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;

    event.preventDefault();

    if (!search.trim()) return;

    const [firstSkill] = filteredSkills;

    if (firstSkill?.id) {
      handleSelectSkill(firstSkill.id);
    } else if (canCreate) {
      void handleCreateSkill();
    }
  };

  const selectedTags = selectedSkills.length > 0 && (
    <ul aria-label="Skills selecionadas" className="flex flex-wrap gap-2">
      {selectedSkills.map((skillId) => {
        const skill = allSkills.find((item) => item.id === skillId);

        return (
          <li key={skillId}>
            <SkillTag
              id={skillId}
              name={skill?.name ?? skillId}
              onRemove={onRemoveSkill}
            />
          </li>
        );
      })}
    </ul>
  );

  const searchField = (
    <>
      <Label htmlFor={inputId}>{label}</Label>

      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          id={inputId}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-controls={filteredSkills.length > 0 ? listId : undefined}
        />
      </InputGroup>
    </>
  );

  const createButton = canCreate && (
    <Button
      type="button"
      variant="outline"
      onClick={handleCreateSkill}
      disabled={isCreating}
      className="w-full justify-start font-normal text-primary"
    >
      + Criar <strong>{search.trim()}</strong>
    </Button>
  );

  const error = errorMessage && (
    <p className="text-sm text-destructive">{errorMessage}</p>
  );

  if (layout === 'pills') {
    return (
      <div className="space-y-4">
        {selectedTags}

        <div className="space-y-2">
          {searchField}

          {filteredSkills.length > 0 && (
            <ul
              id={listId}
              aria-label={`${label}: skills disponíveis`}
              className="flex max-h-48 flex-wrap gap-2 overflow-y-auto rounded-md bg-muted/40 p-3"
            >
              {filteredSkills.map((skill) => (
                <li key={skill.id}>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleSelectSkill(skill.id!)}
                    aria-label={`Adicionar ${skill.name}`}
                    className="h-7 rounded-full bg-background px-3 text-xs font-normal hover:border-primary hover:text-primary"
                  >
                    <Plus aria-hidden className="size-3" />
                    {skill.name}
                  </Button>
                </li>
              ))}
            </ul>
          )}

          {createButton}
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {searchField}

      {filteredSkills.length > 0 && (
        <ul
          id={listId}
          aria-label={label}
          className="max-h-56 overflow-y-auto rounded-md border bg-background p-1"
        >
          {filteredSkills.map((skill) => (
            <li key={skill.id}>
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleSelectSkill(skill.id!)}
                className="w-full justify-start font-normal"
              >
                {skill.name}
              </Button>
            </li>
          ))}
        </ul>
      )}

      {createButton}
      {error}

      <div className="mt-3">{selectedTags}</div>
    </div>
  );
}
