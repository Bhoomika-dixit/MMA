import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../../lib/colors';
import { createCategory, createTransaction, getCategories } from '../lib/api';
import CustomButton from './CustomButton';
import CustomInput from './CustomInput';

const transactionTypes = [
  { label: 'spend', value: 'spend' },
  { label: 'received', value: 'received' },
  { label: 'invested', value: 'invested' },
];

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export default function AddTransactionModal({ visible, user, onClose, onSaved }) {
  const [type, setType] = useState('spend');
  const [date, setDate] = useState(todayInputValue());
  const [toFrom, setToFrom] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedCategory = useMemo(
    () => categories.find((category) => category.category_id === categoryId),
    [categories, categoryId]
  );

  useEffect(() => {
    if (!visible || !user?.email) {
      return;
    }

    let mounted = true;
    setLoadingCategories(true);
    setAddingCategory(false);
    setNewCategoryName('');

    getCategories(user, type)
      .then(({ categories: nextCategories }) => {
        if (!mounted) {
          return;
        }
        setCategories(nextCategories);
        setCategoryId(nextCategories[0]?.category_id || null);
      })
      .catch((error) => {
        Alert.alert('Could not load categories', error.message);
      })
      .finally(() => {
        if (mounted) {
          setLoadingCategories(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [type, user, visible]);

  const resetForm = () => {
    setType('spend');
    setDate(todayInputValue());
    setToFrom('');
    setAmount('');
    setNote('');
    setCategoryId(null);
    setNewCategoryName('');
    setAddingCategory(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSaveCategory = async () => {
    const cleanName = newCategoryName.trim();
    if (!cleanName) {
      Alert.alert('Category required', 'Please enter a category name.');
      return;
    }

    try {
      setSaving(true);
      const { category } = await createCategory(user, {
        category_name: cleanName,
        category_type: type,
      });
      setCategories((current) => [...current, category]);
      setCategoryId(category.category_id);
      setNewCategoryName('');
      setAddingCategory(false);
    } catch (error) {
      Alert.alert('Could not add category', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!amount.trim() || Number(amount) <= 0) {
      Alert.alert('Amount required', 'Please enter a valid amount.');
      return;
    }
    if (!toFrom.trim()) {
      Alert.alert('To/from required', 'Please enter who this transaction is for.');
      return;
    }
    if (!selectedCategory && !newCategoryName.trim()) {
      Alert.alert('Category required', 'Please select or add a category.');
      return;
    }

    try {
      setSaving(true);
      await createTransaction(user, {
        type,
        category_id: selectedCategory?.category_id,
        category_name: selectedCategory ? selectedCategory.category_name : newCategoryName.trim(),
        amount: Number(amount),
        to_from: toFrom.trim(),
        note: note.trim(),
        transaction_date: date,
      });
      resetForm();
      onSaved();
    } catch (error) {
      Alert.alert('Could not save transaction', error.message);
    } finally {
      setSaving(false);
    }
  };

  const sheet = (
    <View style={styles.overlay}>
      <TouchableOpacity activeOpacity={1} onPress={handleClose} style={styles.backdrop} />
      <View style={styles.panel}>
        <View style={styles.header}>
          <Text style={styles.title}>Add transaction</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.closeText}>x</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.segment}>
            {transactionTypes.map((item) => (
              <TouchableOpacity
                key={item.value}
                onPress={() => setType(item.value)}
                style={[styles.segmentButton, type === item.value && styles.activeSegmentButton]}
              >
                <Text style={[styles.segmentText, type === item.value && styles.activeSegmentText]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <CustomInput
            label="Date"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
          />
          <CustomInput
            label="To / From"
            value={toFrom}
            onChangeText={setToFrom}
            placeholder={type === 'received' ? 'From' : 'To'}
          />
          <CustomInput
            label="Amount"
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />

          <Text style={styles.fieldLabel}>Category</Text>
          {loadingCategories ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={COLORS.brand.primary} />
            </View>
          ) : (
            <View style={styles.categoryList}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.category_id}
                  onPress={() => {
                    setCategoryId(category.category_id);
                    setAddingCategory(false);
                  }}
                  style={[
                    styles.categoryChip,
                    category.category_id === categoryId && !addingCategory && styles.activeCategoryChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      category.category_id === categoryId && !addingCategory && styles.activeCategoryChipText,
                    ]}
                  >
                    {category.category_name}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => {
                  setAddingCategory(true);
                  setCategoryId(null);
                }}
                style={[styles.categoryChip, addingCategory && styles.activeCategoryChip]}
              >
                <Text style={[styles.categoryChipText, addingCategory && styles.activeCategoryChipText]}>
                  + Add
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {addingCategory && (
            <View style={styles.addCategoryRow}>
              <CustomInput
                label="New Category"
                value={newCategoryName}
                onChangeText={setNewCategoryName}
                placeholder="Category name"
                wrapperStyle={styles.newCategoryInput}
              />
              <TouchableOpacity
                onPress={handleSaveCategory}
                disabled={saving}
                style={styles.saveCategoryButton}
              >
                <Text style={styles.saveCategoryText}>Save</Text>
              </TouchableOpacity>
            </View>
          )}

          <CustomInput
            label="Note"
            value={note}
            onChangeText={setNote}
            placeholder="Optional"
            multiline
            style={styles.noteInput}
          />

          <CustomButton
            title={saving ? 'Saving...' : 'Save transaction'}
            onPress={handleSubmit}
            disabled={saving}
            style={saving && styles.disabledButton}
          />
        </ScrollView>
      </View>
    </View>
  );

  if (!visible) {
    return null;
  }

  if (Platform.OS === 'web') {
    return sheet;
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      {sheet}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.68)',
  },
  panel: {
    maxHeight: '88%',
    backgroundColor: COLORS.background.modal,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    color: COLORS.text.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: COLORS.text.secondary,
    fontSize: 20,
    fontWeight: '700',
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface.input,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    padding: 3,
    marginBottom: 18,
  },
  segmentButton: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSegmentButton: {
    backgroundColor: COLORS.brand.primary,
  },
  segmentText: {
    color: COLORS.text.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  activeSegmentText: {
    color: COLORS.text.primary,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text.secondary,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  loadingRow: {
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 14,
  },
  categoryChip: {
    borderWidth: 1,
    borderColor: COLORS.surface.inputBorder,
    backgroundColor: COLORS.surface.input,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  activeCategoryChip: {
    backgroundColor: COLORS.surface.selected,
    borderColor: COLORS.brand.primary,
  },
  categoryChipText: {
    color: COLORS.text.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  activeCategoryChipText: {
    color: COLORS.text.primary,
  },
  addCategoryRow: {
    marginBottom: 4,
  },
  newCategoryInput: {
    marginBottom: 8,
  },
  saveCategoryButton: {
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.surface.selected,
    borderWidth: 1,
    borderColor: COLORS.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  saveCategoryText: {
    color: COLORS.text.primary,
    fontWeight: '800',
  },
  noteInput: {
    height: 76,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  disabledButton: {
    opacity: 0.65,
  },
});
