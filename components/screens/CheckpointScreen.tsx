'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  Title,
  Text,
  Button,
  Group,
  Stack,
  TextInput,
  Alert,
  Badge,
  Grid,
  LoadingOverlay,
  Paper,
  Modal,
  Stepper,
  Center,
  Divider,
  Switch,
} from '@mantine/core';
import {
  IconScan,
  IconTicket,
  IconAlertCircle,
  IconCheck,
  IconPrinter,
  IconQrcode,
  IconSearch,
  IconMapPin,
} from '@tabler/icons-react';
import { useCheckout, useTicket, useZones, useAdminSubscriptions } from '@/hooks/useApi';
import { useUI } from '@/hooks/useStore';
import { formatDuration } from '@/lib/utils';
import { CheckoutResponse, Ticket } from '@/types';
import { UI_CONSTANTS } from '@/types/constants';
import { ZoneStatusCard } from '@/components/ZoneStatusCard';

const checkoutSchema = z.object({
  ticketId: z.string().min(1, 'Please enter a ticket ID'),
  forceConvertToVisitor: z.boolean().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const CheckpointScreen: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [scannedTicketId] = useState<string>('');
  const [searchMode, setSearchMode] = useState<'scan' | 'manual'>('scan');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<CheckoutResponse | null>(null);

  const { data: zones, isLoading: zonesLoading, error: zonesError } = useZones();
  const checkoutMutation = useCheckout();
  const { showSuccess, showError } = useUI();

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      ticketId: '',
      forceConvertToVisitor: false,
    },
  });

  const { watch, setValue, handleSubmit, reset, formState: { errors } } = form;
  const watchedTicketId = watch('ticketId');

  const { data: ticket, isLoading: ticketLoading, error: ticketError } = useTicket(
    watchedTicketId,
    !!watchedTicketId && watchedTicketId.length > 0
  );

  const { data: allSubscriptions } = useAdminSubscriptions();
  const subscription = ticket?.type === 'subscriber' 
    ? allSubscriptions?.find(sub =>
        sub.currentCheckins?.some(checkin => checkin.ticketId === ticket.id)
      )
    : null;

  useEffect(() => {
    if (scannedTicketId) {
      setValue('ticketId', scannedTicketId);
      setActiveStep(1);
    }
  }, [scannedTicketId, setValue]);

  const handleCheckout = async (data: CheckoutFormData) => {
    try {
      const result = await checkoutMutation.mutateAsync({
        ticketId: data.ticketId,
        forceConvertToVisitor: data.forceConvertToVisitor,
      });
      
      setCheckoutResult(result);
      setShowCheckoutModal(true);
      showSuccess('Checkout successful!');
      
      setTimeout(() => {
        handlePrintReceipt(result, ticket);
      }, 1000);
      
      reset();
      setActiveStep(0);
    } catch (error) {
      showError('Checkout failed. Please try again.');
    }
  };

  const handleScanTicket = () => {
    showError('Camera/scanner integration required for ticket scanning');
  };

  const handleManualEntry = () => {
    setSearchMode('manual');
  };

  const handlePrintReceipt = (result: CheckoutResponse, ticket: Ticket | undefined) => {
    if (!ticket) return;

    const printWindow = window.open('', '_blank', `width=${UI_CONSTANTS.PRINT_WINDOW_WIDTH},height=${UI_CONSTANTS.PRINT_WINDOW_HEIGHT}`);
    if (!printWindow) {
      showError('Please allow popups for this site to print receipts');
      return;
    }

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Parking Receipt</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
            .receipt { 
              border: 2px solid #000; 
              padding: ${UI_CONSTANTS.TICKET_PADDING}px; 
              max-width: ${UI_CONSTANTS.TICKET_MAX_WIDTH}px; 
              margin: 0 auto;
            }
            .header { text-align: center; margin-bottom: 20px; }
            .details { margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
            .breakdown { margin: 20px 0; }
            .breakdown-item { display: flex; justify-content: space-between; margin: 5px 0; }
            .total { font-weight: bold; border-top: 1px solid #000; padding-top: 10px; margin-top: 10px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="header">
              <h1>PARKING RECEIPT</h1>
              <p>Thank you for using our parking service</p>
            </div>
            <div class="details">
              <div class="detail-row">
                <span><strong>Ticket ID:</strong></span>
                <span>${ticket.id}</span>
              </div>
              <div class="detail-row">
                <span><strong>Type:</strong></span>
                <span>${ticket.type === 'visitor' ? 'Visitor' : 'Subscriber'}</span>
              </div>
              <div class="detail-row">
                <span><strong>Check-in Time:</strong></span>
                <span>${new Date(ticket.checkinAt).toLocaleString()}</span>
              </div>
              <div class="detail-row">
                <span><strong>Check-out Time:</strong></span>
                <span>${new Date().toLocaleString()}</span>
              </div>
              <div class="detail-row">
                <span><strong>Duration:</strong></span>
                <span>${formatDuration(ticket.checkinAt)}</span>
              </div>
            </div>
            <div class="breakdown">
              <h3>Cost Breakdown</h3>
              ${result.breakdown.map(item => `
                <div class="breakdown-item">
                  <span>${item.from} - ${item.to} (${item.hours}h @ $${item.rate}/${item.rateMode})</span>
                  <span>$${item.amount.toFixed(2)}</span>
                </div>
              `).join('')}
              <div class="breakdown-item total">
                <span>Total Amount</span>
                <span>$${result.amount.toFixed(2)}</span>
              </div>
            </div>
            <div class="footer">
              <p>Please keep this receipt for your records</p>
            </div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(receiptHTML);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
  };

  const isLoading = zonesLoading || ticketLoading || checkoutMutation.isPending;

  const ticketZone = zones?.find(zone => ticket?.zoneId === zone.id);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <Stack gap="lg">
        <Grid>
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Card className="relative">
              <LoadingOverlay visible={isLoading} />
              
              <Title order={3} mb="md">
                <IconScan className="inline mr-2" size={20} />
                Checkout Process
              </Title>

              <form onSubmit={handleSubmit(handleCheckout)}>
                <Stepper active={activeStep} onStepClick={setActiveStep} mb="xl">
                  <Stepper.Step
                    label="Scan/Enter Ticket"
                    description="Scan QR code or enter ticket ID"
                    icon={<IconQrcode size={16} />}
                  />
                  <Stepper.Step
                    label="Verify Ticket"
                    description="Review ticket details"
                    icon={<IconSearch size={16} />}
                  />
                  <Stepper.Step
                    label="Process Checkout"
                    description="Complete payment and checkout"
                    icon={<IconCheck size={16} />}
                  />
                </Stepper>

                {activeStep === 0 && (
                  <Stack gap="md">
                    <Title order={4}>Ticket Input</Title>
                    
                    <Group>
                      <Button
                        variant={searchMode === 'scan' ? 'filled' : 'outline'}
                        leftSection={<IconQrcode size={16} />}
                        onClick={() => setSearchMode('scan')}
                      >
                        Scan QR Code
                      </Button>
                      <Button
                        variant={searchMode === 'manual' ? 'filled' : 'outline'}
                        leftSection={<IconTicket size={16} />}
                        onClick={handleManualEntry}
                      >
                        Manual Entry
                      </Button>
                    </Group>

                    {searchMode === 'scan' && (
                      <Paper p="md" withBorder>
                        <Stack gap="md" align="center">
                          <IconQrcode size={48} color="var(--mantine-color-blue-6)" />
                          <Text size="sm" c="dimmed" ta="center">
                            Position the QR code within the camera view to scan
                          </Text>
                          <Button
                            onClick={handleScanTicket}
                            leftSection={<IconScan size={16} />}
                            variant="light"
                          >
                            Scan Ticket
                          </Button>
                        </Stack>
                      </Paper>
                    )}

                    {searchMode === 'manual' && (
                      <TextInput
                        label="Ticket ID"
                        placeholder="Enter ticket ID manually"
                        value={watchedTicketId}
                        onChange={(e) => setValue('ticketId', e.target.value)}
                        error={errors.ticketId?.message}
                        leftSection={<IconTicket size={16} />}
                        required
                      />
                    )}

                    <Group>
                      <Button 
                        onClick={() => setActiveStep(1)}
                        disabled={!watchedTicketId.trim()}
                      >
                        Next Step
                      </Button>
                    </Group>
                  </Stack>
                )}

                {activeStep === 1 && (
                  <Stack gap="md">
                    <Title order={4}>Ticket Verification</Title>
                    
                    {ticketLoading && (
                      <Center p="xl">
                        <LoadingOverlay visible />
                      </Center>
                    )}

                    {ticketError && (
                      <Alert icon={<IconAlertCircle size={16} />} color="red">
                        Ticket not found. Please check the ticket ID and try again.
                      </Alert>
                    )}

                    {ticket && (
                      <Paper p="md" withBorder>
                        <Title order={5} mb="md">Ticket Details</Title>
                        <Stack gap="sm">
                          <Group justify="space-between">
                            <Text fw={500}>Ticket ID:</Text>
                            <Text ff="monospace">{ticket.id}</Text>
                          </Group>
                          
                          <Group justify="space-between">
                            <Text fw={500}>Type:</Text>
                            <Badge color={ticket.type === 'visitor' ? 'blue' : 'green'}>
                              {ticket.type === 'visitor' ? 'Visitor' : 'Subscriber'}
                            </Badge>
                          </Group>
                          
                          <Group justify="space-between">
                            <Text fw={500}>Zone:</Text>
                            <Text>{ticketZone?.name || 'Loading...'}</Text>
                          </Group>
                          
                          <Group justify="space-between">
                            <Text fw={500}>Check-in Time:</Text>
                            <Text>{new Date(ticket.checkinAt).toLocaleString()}</Text>
                          </Group>
                          
                          <Group justify="space-between">
                            <Text fw={500}>Duration:</Text>
                            <Text>{formatDuration(ticket.checkinAt)}</Text>
                          </Group>

                          {ticket.type === 'subscriber' && subscription && (
                            <>
                              <Divider />
                              <Title order={6} c="green">Subscription Details</Title>
                              <Group justify="space-between">
                                <Text fw={500}>Subscriber:</Text>
                                <Text>{subscription.userName}</Text>
                              </Group>
                              <Group justify="space-between">
                                <Text fw={500}>Subscription ID:</Text>
                                <Text ff="monospace" size="sm">{subscription.id}</Text>
                              </Group>
                              <Group justify="space-between">
                                <Text fw={500}>Category:</Text>
                                <Text>{subscription.category}</Text>
                              </Group>
                              <Group justify="space-between">
                                <Text fw={500}>Status:</Text>
                                <Badge color={subscription.active ? 'green' : 'red'}>
                                  {subscription.active ? 'Active' : 'Inactive'}
                                </Badge>
                              </Group>
                              {subscription.cars && subscription.cars.length > 0 && (
                                <div>
                                  <Text fw={500} mb="xs">Registered Cars:</Text>
                                  <Stack gap="xs">
                                    {subscription.cars.map((car, index) => (
                                      <Paper key={index} p="xs" withBorder>
                                        <Group justify="space-between">
                                          <Text size="sm" fw={500}>{car.plate}</Text>
                                          <Text size="sm" c="dimmed">{car.brand} {car.model}</Text>
                                        </Group>
                                        <Text size="xs" c="dimmed">{car.color}</Text>
                                      </Paper>
                                    ))}
                                  </Stack>
                                </div>
                              )}
                            </>
                          )}
                        </Stack>
                      </Paper>
                    )}

                    <Group>
                      <Button variant="outline" onClick={() => setActiveStep(0)}>
                        Previous
                      </Button>
                      <Button 
                        onClick={() => setActiveStep(2)}
                        disabled={!ticket}
                      >
                        Next Step
                      </Button>
                    </Group>
                  </Stack>
                )}

                {activeStep === 2 && ticket && (
                  <Stack gap="md">
                    <Title order={4}>Checkout Processing</Title>
                    
                    <Paper p="md" withBorder>
                      <Title order={5} mb="md">Final Confirmation</Title>
                      <Stack gap="sm">
                        <Group justify="space-between">
                          <Text fw={500}>Ticket ID:</Text>
                          <Text ff="monospace">{ticket.id}</Text>
                        </Group>
                        <Group justify="space-between">
                          <Text fw={500}>Duration:</Text>
                          <Text>{formatDuration(ticket.checkinAt)}</Text>
                        </Group>
                        <Group justify="space-between">
                          <Text fw={500}>Zone:</Text>
                          <Text>{ticketZone?.name || 'Loading...'}</Text>
                        </Group>
                      </Stack>
                    </Paper>

                    {ticket.type === 'subscriber' && subscription && (
                      <div>
                        <Divider mb="md" />
                        <Title order={6} c="orange" mb="md">Plate Verification</Title>
                        <Alert color="yellow" icon={<IconAlertCircle size={16} />} mb="md">
                          <Text size="sm">
                            Please verify that the car plate matches one of the registered vehicles above.
                            If there&apos;s a mismatch, you can convert to visitor pricing.
                          </Text>
                        </Alert>
                        <Switch
                          label="Force convert to visitor pricing"
                          description="Apply visitor rates instead of subscriber rates (use if plate doesn't match)"
                          checked={form.watch('forceConvertToVisitor')}
                          onChange={(e) => setValue('forceConvertToVisitor', e.currentTarget.checked)}
                        />
                      </div>
                    )}

                    <Group>
                      <Button variant="outline" onClick={() => setActiveStep(1)}>
                        Previous
                      </Button>
                      <Button 
                        type="submit"
                        loading={checkoutMutation.isPending}
                        leftSection={<IconCheck size={16} />}
                      >
                        Complete Checkout
                      </Button>
                    </Group>
                  </Stack>
                )}
              </form>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <Stack gap="md">
              <ZoneStatusCard 
                zones={zones} 
                zonesError={zonesError}
                title="Zone Status"
                icon={<IconMapPin className="inline mr-2" size={20} />}
              />
            </Stack>
          </Grid.Col>
        </Grid>

        <Modal
          opened={showCheckoutModal}
          onClose={() => setShowCheckoutModal(false)}
          title="Checkout Successful"
          size="md"
        >
          {checkoutResult && (
            <Stack gap="md">
              <Paper p="md" withBorder>
                <Title order={5} mb="md">Receipt Summary</Title>
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Text fw={500}>Total Amount:</Text>
                    <Text fw={500} size="lg">${checkoutResult.amount.toFixed(2)}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fw={500}>Duration:</Text>
                    <Text>{formatDuration(ticket?.checkinAt || '')}</Text>
                  </Group>
                </Stack>
              </Paper>
              
              <Group>
                <Button
                  onClick={() => handlePrintReceipt(checkoutResult, ticket)}
                  leftSection={<IconPrinter size={16} />}
                  fullWidth
                >
                  Print Receipt
                </Button>
              </Group>
            </Stack>
          )}
        </Modal>
      </Stack>
    </div>
  );
};