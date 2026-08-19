import { supabase } from './config';

// Criar uma nova vistoria
export async function createInspection(data) {
  try {
    const { data: result, error } = await supabase
      .from('inspections')
      .insert([data])
      .select()
      .single();
    if (error) throw error;
    return result;
  } catch (error) {
    console.error('Erro ao criar vistoria:', error);
    throw error;
  }
}

// Buscar todas as vistorias
export async function getInspections() {
  try {
    const { data, error } = await supabase
      .from('inspections')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Erro ao buscar vistorias:', error);
    throw error;
  }
}

// Buscar uma vistoria específica
export async function getInspection(id) {
  try {
    const { data, error } = await supabase
      .from('inspections')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Erro ao buscar vistoria:', error);
    throw error;
  }
}

// Atualizar uma vistoria
export async function updateInspection(id, data) {
  try {
    const { data: result, error } = await supabase
      .from('inspections')
      .update(data)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return result;
  } catch (error) {
    console.error('Erro ao atualizar vistoria:', error);
    throw error;
  }
}

// Deletar uma vistoria
export async function deleteInspection(id) {
  try {
    const { error } = await supabase
      .from('inspections')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Erro ao deletar vistoria:', error);
    throw error;
  }
}