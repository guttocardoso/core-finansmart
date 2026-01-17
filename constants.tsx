
import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  ShoppingBag, 
  Home, 
  Car, 
  Utensils, 
  HeartPulse, 
  Briefcase 
} from 'lucide-react';

export const CATEGORIES = {
  REVENUE: ['Salário', 'Freelance', 'Investimentos', 'Outros'],
  EXPENSE: ['Aluguel/Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Outros'],
  INVESTMENT: ['Ações', 'Renda Fixa', 'Cripto', 'Reserva de Emergência', 'Outros']
};

export const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const TRANSACTION_ICONS = {
  REVENUE: <TrendingUp className="text-green-500" />,
  EXPENSE: <TrendingDown className="text-red-500" />,
  INVESTMENT: <PiggyBank className="text-blue-500" />
};
