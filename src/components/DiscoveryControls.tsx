import React from 'react';
import {useApp} from '../context/AppContext';
import {ChildrenAgeFilter} from './ChildrenAgeFilter';

const copy={
  en:['Filters','Family options','Show results','Search places and deals','Dining','Availability','Recommended','Results','On map'],
  ar:['الفلاتر','خيارات العائلة','عرض النتائج','ابحث عن أماكن وعروض','المطاعم','التوفر','مقترحات','النتائج','على الخريطة'],
  fr:['Filtres','Options famille','Afficher les résultats','Lieux et offres','Restaurants','Disponibilité','Suggestions','Résultats','Sur la carte'],
  ru:['Фильтры','Для семей','Показать результаты','Поиск мест и акций','Еда','Наличие','Рекомендуем','Результаты','На карте'],
  ur:['فلٹرز','خاندانی اختیارات','نتائج دکھائیں','جگہیں اور آفرز','کھانا','دستیابی','تجویز کردہ','نتائج','نقشے پر'],
  af:['Filters','Gesinsopsies','Wys resultate','Soek plekke','Eetplekke','Beskikbaarheid','Aanbeveel','Resultate','Op kaart'],
  zh:['筛选','家庭选项','查看结果','搜索场所和优惠','餐饮','可用情况','推荐','结果','地图上'],
};
export function useDiscoveryLabels(){
  const {language}=useApp();
  const [filters,family,show,search,dining,availability,recommended,results,onMap]=copy[language as keyof typeof copy]||copy.en;
  return {filters,family,show,search,dining,availability,recommended,results,onMap};
}
export function FamilyOptions({ages,onChange}:{ages:number[];onChange:(a:number[])=>void}){
  const {language}=useApp();
  const labels=useDiscoveryLabels();
  return <details className="sd-family-options">
    <summary>{labels.family}{ages.length>0&&' ('+ages.length+')'}</summary>
    <ChildrenAgeFilter ages={ages} onChange={onChange} language={language}/>
  </details>
}
