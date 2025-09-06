
import React, { useState } from 'react';
import {
  Box,
  Title,
  Group,
  Badge,
  Tabs,
  Grid,
  Card,
  Text,
  Progress,
  ScrollArea,
  Table,
  ActionIcon,
  Tooltip,
  Button,
  Modal,
  Stack,
  TextInput,
  NumberInput,
  Select,
} from '@mantine/core';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  IconChartBar,
  IconMapPin,
  IconSettings,
  IconCreditCard,
  IconLock,
  IconLockOpen,
  IconEdit,
  IconPlus,
  IconActivity,
} from '@tabler/icons-react';
import { 
  useZones, 
  useCategories, 
  useParkingStateReport,
  useAdminSubscriptions,
  useUpdateCategory,
  useToggleZoneOpen,
  useCreateRushHour,
  useCreateVacation
} from '@/hooks/useApi';
import { useUI } from '@/hooks/useStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { Category, UpdateCategoryRequest, CreateRushHourRequest, CreateVacationRequest } from '@/types';

const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  rateNormal: z.number().min(0, 'Normal rate must be positive'),
  rateSpecial: z.number().min(0, 'Special rate must be positive'),
});

const rushHourSchema = z.object({
  weekDay: z.number().min(0).max(6, 'Week day must be 0-6'),
  from: z.string().min(1, 'From time is required'),
  to: z.string().min(1, 'To time is required'),
});

const vacationSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  from: z.string().min(1, 'From date is required'),
  to: z.string().min(1, 'To date is required'),
});

type CategoryFormData = z.infer<typeof categorySchema>;
type RushHourFormData = z.infer<typeof rushHourSchema>;
type VacationFormData = z.infer<typeof vacationSchema>;

export const AdminDashboardScreen: React.FC = () => {

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedItem, setSelectedItem] = useState<Category | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'category' | 'rush-hour' | 'vacation'>('category');
  const { data: zones } = useZones();
  const { data: categories } = useCategories();
  const { data: parkingStateReport } = useParkingStateReport();
  const { data: subscriptions } = useAdminSubscriptions();
  const { showSuccess, showError } = useUI();
  const { isConnected } = useWebSocket();
  const updateCategoryMutation = useUpdateCategory();
  const toggleZoneOpenMutation = useToggleZoneOpen();
  const createRushHourMutation = useCreateRushHour();
  const createVacationMutation = useCreateVacation();
  const categoryForm = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      rateNormal: 0,
      rateSpecial: 0,
    },
  });

  const rushHourForm = useForm<RushHourFormData>({
    resolver: zodResolver(rushHourSchema),
    defaultValues: {
      weekDay: 0,
      from: '',
      to: '',
    },
  });

  const vacationForm = useForm<VacationFormData>({
    resolver: zodResolver(vacationSchema),
    defaultValues: {
      name: '',
      from: '',
      to: '',
    },
  });
  const handleCreateItem = (type: 'category' | 'rush-hour' | 'vacation') => {
    setModalType(type);
    setSelectedItem(null);
    setShowModal(true);
    resetAllForms();
  };

  const handleEditCategory = (category: Category) => {
    setModalType('category');
    setSelectedItem(category);
    setShowModal(true);
    categoryForm.reset({
      name: category.name || '',
      rateNormal: category.rateNormal || 0,
      rateSpecial: category.rateSpecial || 0,
    });
  };

  const resetAllForms = () => {
    categoryForm.reset();
    rushHourForm.reset();
    vacationForm.reset();
  };

  const handleSaveItem = async () => {
    try {
      const form = getCurrentForm();
      const formData = form.getValues();

      if (selectedItem && modalType === 'category') {

        await updateCategoryMutation.mutateAsync({ id: selectedItem.id, data: formData as UpdateCategoryRequest });
        showSuccess('Category rates updated successfully!');
      } else {

        switch (modalType) {
          case 'rush-hour':
            await createRushHourMutation.mutateAsync(formData as CreateRushHourRequest);
            showSuccess('Rush hour created successfully!');
            break;
          case 'vacation':
            await createVacationMutation.mutateAsync(formData as CreateVacationRequest);
            showSuccess('Vacation created successfully!');
            break;
        }
      }
      setShowModal(false);
    } catch {
      showError(`Failed to save ${modalType}. Please try again.`);
    }
  };

  const getCurrentForm = () => {
    switch (modalType) {
      case 'category': return categoryForm;
      case 'rush-hour': return rushHourForm;
      case 'vacation': return vacationForm;
      default: return categoryForm;
    }
  };

  const handleCategoryNumberChange = (field: 'rateNormal' | 'rateSpecial', value: string | number) => {
    categoryForm.setValue(field, typeof value === 'number' ? value : 0);
  };

  const handleToggleZoneOpen = async (zoneId: string, isOpen: boolean) => {
    try {
      await toggleZoneOpenMutation.mutateAsync({ id: zoneId, data: { open: isOpen } });
      showSuccess(`Zone ${isOpen ? 'opened' : 'closed'} successfully!`);
    } catch {
      showError(`Failed to ${isOpen ? 'open' : 'close'} zone. Please try again.`);
    }
  };
  const totalZones = parkingStateReport?.length || zones?.length || 0;
  const totalOccupancy = parkingStateReport?.reduce((sum, zone) => sum + zone.occupied, 0) || zones?.reduce((sum, zone) => sum + zone.occupied, 0) || 0;
  const totalCapacity = parkingStateReport?.reduce((sum, zone) => sum + zone.totalSlots, 0) || zones?.reduce((sum, zone) => sum + zone.totalSlots, 0) || 0;
  const occupancyRate = totalCapacity > 0 ? (totalOccupancy / totalCapacity) * 100 : 0;
  const totalSubscriptions = subscriptions?.length || 0;

  return (
    <Box>
      <Group justify="space-between" mb="xl">
        <Title order={2}>Admin Dashboard</Title>
        {isConnected && (
          <Badge color={isConnected ? "green" : "red"} size="sm">
            {isConnected ? "Live Updates Active" : "Offline"}
          </Badge>
        )}
      </Group>

      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'overview')}>
        <Tabs.List>
          <Tabs.Tab value="overview" leftSection={<IconChartBar size={16} />}>
            Overview
          </Tabs.Tab>
          <Tabs.Tab value="zones" leftSection={<IconMapPin size={16} />}>
            Zones
          </Tabs.Tab>
          <Tabs.Tab value="categories" leftSection={<IconSettings size={16} />}>
            Categories
          </Tabs.Tab>
          <Tabs.Tab value="subscriptions" leftSection={<IconCreditCard size={16} />}>
            Subscriptions
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="overview" pt="xl">
          <Grid>
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <Card withBorder>
                <Group justify="space-between">
                  <div>
                    <Text size="sm" c="dimmed">Total Zones</Text>
                    <Text size="xl" fw={700}>{totalZones}</Text>
                  </div>
                  <IconMapPin size={32} color="var(--mantine-color-blue-6)" />
                </Group>
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <Card withBorder>
                <Group justify="space-between">
                  <div>
                    <Text size="sm" c="dimmed">Total Subscriptions</Text>
                    <Text size="xl" fw={700}>{totalSubscriptions}</Text>
                  </div>
                  <IconCreditCard size={32} color="var(--mantine-color-green-6)" />
                </Group>
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <Card withBorder>
                <Group justify="space-between">
                  <div>
                    <Text size="sm" c="dimmed">Occupancy Rate</Text>
                    <Text size="xl" fw={700}>{occupancyRate.toFixed(1)}%</Text>
                  </div>
                  <IconActivity size={32} color="var(--mantine-color-orange-6)" />
                </Group>
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, lg: 4 }}>
              <Card withBorder>
                <Title order={4} mb="md">Quick Actions</Title>
                <Stack gap="sm">
                  <Button 
                    leftSection={<IconPlus size={16} />} 
                    onClick={() => handleCreateItem('rush-hour')}
                    variant="light"
                  >
                    Add Rush Hour
                  </Button>
                  <Button 
                    leftSection={<IconPlus size={16} />} 
                    onClick={() => handleCreateItem('vacation')}
                    variant="light"
                  >
                    Add Vacation
                  </Button>
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>
        </Tabs.Panel>

        <Tabs.Panel value="categories" pt="xl">
          <Card withBorder>
            <Title order={4} mb="md">Category Rate Management</Title>
            <ScrollArea h={400}>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Name</Table.Th>
                    <Table.Th>Normal Rate</Table.Th>
                    <Table.Th>Special Rate</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {categories?.map((category) => (
                    <Table.Tr key={category.id}>
                      <Table.Td>
                        <Text fw={500}>{category.name}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">${category.rateNormal}/hour</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm">${category.rateSpecial}/hour</Text>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <Tooltip label="Edit Rates">
                            <ActionIcon variant="subtle" size="sm" onClick={() => handleEditCategory(category)}>
                              <IconEdit size={14} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>
          </Card>
        </Tabs.Panel>

        <Tabs.Panel value="zones" pt="xl">
          <Card withBorder>
            <Title order={4} mb="md">Zone Management</Title>
            <Text c="dimmed" mb="md">Zone management features coming soon...</Text>
          </Card>
        </Tabs.Panel>

        <Tabs.Panel value="subscriptions" pt="xl">
          <Card withBorder>
            <Title order={4} mb="md">Subscription Management</Title>
            <Text c="dimmed" mb="md">Subscription management features coming soon...</Text>
          </Card>
        </Tabs.Panel>
      </Tabs>

      <Modal
        opened={showModal}
        onClose={() => setShowModal(false)}
        title={`${selectedItem ? 'Edit' : 'Create'} ${modalType.charAt(0).toUpperCase() + modalType.slice(1)}`}
        size="md"
      >
        <form onSubmit={getCurrentForm().handleSubmit(handleSaveItem)}>
          <Stack gap="md">
            {modalType === 'category' && (
              <>
                <TextInput
                  label="Category Name"
                  placeholder="Enter category name"
                  {...categoryForm.register('name')}
                  error={categoryForm.formState.errors.name?.message}
                  required
                />
                <NumberInput
                  label="Normal Rate ($/hour)"
                  placeholder="Enter normal rate"
                  value={categoryForm.watch('rateNormal')}
                  onChange={(value) => handleCategoryNumberChange('rateNormal', value)}
                  error={categoryForm.formState.errors.rateNormal?.message}
                  min={0}
                  step={0.1}
                  required
                />
                <NumberInput
                  label="Special Rate ($/hour)"
                  placeholder="Enter special rate"
                  value={categoryForm.watch('rateSpecial')}
                  onChange={(value) => handleCategoryNumberChange('rateSpecial', value)}
                  error={categoryForm.formState.errors.rateSpecial?.message}
                  min={0}
                  step={0.1}
                  required
                />
              </>
            )}

            {modalType === 'rush-hour' && (
              <>
                <Select
                  label="Day of Week"
                  placeholder="Select day"
                  data={[
                    { value: '0', label: 'Sunday' },
                    { value: '1', label: 'Monday' },
                    { value: '2', label: 'Tuesday' },
                    { value: '3', label: 'Wednesday' },
                    { value: '4', label: 'Thursday' },
                    { value: '5', label: 'Friday' },
                    { value: '6', label: 'Saturday' },
                  ]}
                  value={rushHourForm.watch('weekDay').toString()}
                  onChange={(value) => rushHourForm.setValue('weekDay', parseInt(value || '0'))}
                  error={rushHourForm.formState.errors.weekDay?.message}
                  required
                />
                <TextInput
                  label="From Time (HH:MM)"
                  placeholder="09:00"
                  {...rushHourForm.register('from')}
                  error={rushHourForm.formState.errors.from?.message}
                  required
                />
                <TextInput
                  label="To Time (HH:MM)"
                  placeholder="17:00"
                  {...rushHourForm.register('to')}
                  error={rushHourForm.formState.errors.to?.message}
                  required
                />
              </>
            )}

            {modalType === 'vacation' && (
              <>
                <TextInput
                  label="Vacation Name"
                  placeholder="Enter vacation name"
                  {...vacationForm.register('name')}
                  error={vacationForm.formState.errors.name?.message}
                  required
                />
                <TextInput
                  label="From Date (YYYY-MM-DD)"
                  placeholder="2024-01-01"
                  {...vacationForm.register('from')}
                  error={vacationForm.formState.errors.from?.message}
                  required
                />
                <TextInput
                  label="To Date (YYYY-MM-DD)"
                  placeholder="2024-01-07"
                  {...vacationForm.register('to')}
                  error={vacationForm.formState.errors.to?.message}
                  required
                />
              </>
            )}

            <Group justify="flex-end" mt="md">
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={updateCategoryMutation.isPending || createRushHourMutation.isPending || createVacationMutation.isPending}>
                {selectedItem ? 'Update' : 'Create'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Box>
  );
};