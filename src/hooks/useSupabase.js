import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';

// ============================================
// FUNÇÕES DO SUPABASE
// ============================================

// Criar vistoria
const createInspection = async (inspectionData) => {
  const { data, error } = await supabase
    .from('inspections')  // ← NOME DA TABELA EM MINÚSCULO
    .insert([inspectionData])
    .select();

  if (error) throw error;
  return data?.[0] || null;
};

// Buscar todas as vistorias
const getInspections = async () => {
  const { data, error } = await supabase
    .from('inspections')  // ← NOME DA TABELA EM MINÚSCULO
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

// Buscar uma vistoria específica
const getInspection = async (id) => {
  const { data, error } = await supabase
    .from('inspections')  // ← NOME DA TABELA EM MINÚSCULO
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

// Atualizar vistoria
const updateInspection = async (id, updateData) => {
  const { data, error } = await supabase
    .from('inspections')  // ← NOME DA TABELA EM MINÚSCULO
    .update(updateData)
    .eq('id', id)
    .select();

  if (error) throw error;
  return data?.[0] || null;
};

// Deletar vistoria
const deleteInspection = async (id) => {
  const { error } = await supabase
    .from('inspections')  // ← NOME DA TABELA EM MINÚSCULO
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};

// ============================================
// HOOK PRINCIPAL
// ============================================

export function useSupabase() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  // Criar
  const create = useCallback(async (inspectionData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await createInspection(inspectionData);
      setData(result);
      return result;
    } catch (err) {
      console.error('❌ Erro ao criar:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Buscar todas
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getInspections();
      setData(result);
      return result;
    } catch (err) {
      console.error('❌ Erro ao buscar:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Buscar uma
  const fetchOne = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const result = await getInspection(id);
      setData(result);
      return result;
    } catch (err) {
      console.error('❌ Erro ao buscar vistoria:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Atualizar
  const update = useCallback(async (id, updateData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await updateInspection(id, updateData);
      setData(result);
      return result;
    } catch (err) {
      console.error('❌ Erro ao atualizar:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Deletar
  const remove = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const result = await deleteInspection(id);
      setData(result);
      return result;
    } catch (err) {
      console.error('❌ Erro ao deletar:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    data,
    setData,
    create,
    fetchAll,
    fetchOne,
    update,
    remove,
  };
}